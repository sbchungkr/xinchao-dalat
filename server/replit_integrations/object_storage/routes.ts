import type { Express } from "express";
import { ObjectStorageService, ObjectNotFoundError, objectStorageClient } from "./objectStorage";

/**
 * Register object storage routes for file uploads.
 *
 * This provides example routes for the presigned URL upload flow:
 * 1. POST /api/uploads/request-url - Get a presigned URL for uploading
 * 2. The client then uploads directly to the presigned URL
 *
 * IMPORTANT: These are example routes. Customize based on your use case:
 * - Add authentication middleware for protected uploads
 * - Add file metadata storage (save to database after upload)
 * - Add ACL policies for access control
 */
export function registerObjectStorageRoutes(app: Express): void {
  const objectStorageService = new ObjectStorageService();

  /**
   * Request a presigned URL for file upload.
   *
   * Request body (JSON):
   * {
   *   "name": "filename.jpg",
   *   "size": 12345,
   *   "contentType": "image/jpeg"
   * }
   *
   * Response:
   * {
   *   "uploadURL": "https://storage.googleapis.com/...",
   *   "objectPath": "/objects/uploads/uuid"
   * }
   *
   * IMPORTANT: The client should NOT send the file to this endpoint.
   * Send JSON metadata only, then upload the file directly to uploadURL.
   */
  app.post("/api/uploads/request-url", async (req, res) => {
    try {
      const { name, size, contentType } = req.body;

      if (!name) {
        return res.status(400).json({
          error: "Missing required field: name",
        });
      }

      const uploadURL = await objectStorageService.getObjectEntityUploadURL();

      // Extract object path from the presigned URL for later reference
      const objectPath = objectStorageService.normalizeObjectEntityPath(uploadURL);

      res.json({
        uploadURL,
        objectPath,
        // Echo back the metadata for client convenience
        metadata: { name, size, contentType },
      });
    } catch (error) {
      console.error("Error generating upload URL:", error);
      res.status(500).json({ error: "Failed to generate upload URL" });
    }
  });

  /**
   * Serve uploaded objects.
   *
   * GET /objects/:objectPath(*)
   *
   * This serves files from object storage. For public files, no auth needed.
   * For protected files, add authentication middleware and ACL checks.
   */
  app.get("/objects/:objectPath(*)", async (req, res) => {
    try {
      const objectFile = await objectStorageService.getObjectEntityFile(req.path);
      await objectStorageService.downloadObject(objectFile, res, 31536000, req);
    } catch (error) {
      if (error instanceof ObjectNotFoundError) {
        return res.status(404).json({ error: "Object not found" });
      }
      console.error("Error serving object:", error);
      return res.status(500).json({ error: "Failed to serve object" });
    }
  });

  /**
   * Delete an uploaded object.
   *
   * DELETE /api/objects/delete
   * Body: { objectPath: "/objects/uploads/uuid" }
   *
   * Deletes a file from object storage. Should be called when replacing images
   * or when removing images from a business listing.
   */
  // Debug endpoint to list files in storage
  app.get("/api/objects/debug-list", async (req, res) => {
    try {
      const privateDir = process.env.PRIVATE_OBJECT_DIR || "";
      const publicPaths = process.env.PUBLIC_OBJECT_SEARCH_PATHS || "";
      const { bucketName, objectName: privatePrefix } = parseObjectPathHelper(privateDir);
      
      console.log(`[Debug] PRIVATE_OBJECT_DIR: ${privateDir}`);
      console.log(`[Debug] PUBLIC_OBJECT_SEARCH_PATHS: ${publicPaths}`);
      console.log(`[Debug] Bucket: ${bucketName}, Private Prefix: ${privatePrefix}`);
      
      const bucket = objectStorageClient.bucket(bucketName);
      
      // List private files
      const [privateFiles] = await bucket.getFiles({ prefix: privatePrefix, maxResults: 50 });
      const privateFileList = privateFiles.map(f => ({
        name: f.name,
        size: f.metadata.size,
        updated: f.metadata.updated
      }));

      // List public files
      const publicPrefix = publicPaths.split(",")[0].split("/").slice(2).join("/") || "public";
      const [publicFiles] = await bucket.getFiles({ prefix: publicPrefix, maxResults: 50 });
      const publicFileList = publicFiles.map(f => ({
        name: f.name,
        size: f.metadata.size,
        updated: f.metadata.updated
      }));

      // List ALL files in bucket (no prefix)
      const [allFiles] = await bucket.getFiles({ maxResults: 100 });
      const allFileList = allFiles.map(f => ({
        name: f.name,
        size: f.metadata.size,
        updated: f.metadata.updated
      }));
      
      res.json({
        privateDir,
        publicPaths,
        bucketName,
        privatePrefix,
        publicPrefix,
        privateFiles: privateFileList,
        publicFiles: publicFileList,
        allFiles: allFileList
      });
    } catch (error) {
      console.error("Error listing files:", error);
      res.status(500).json({ error: (error as Error).message });
    }
  });

  function parseObjectPathHelper(path: string): { bucketName: string; objectName: string } {
    if (!path.startsWith("/")) {
      path = `/${path}`;
    }
    const pathParts = path.split("/");
    const bucketName = pathParts[1];
    const objectName = pathParts.slice(2).join("/");
    return { bucketName, objectName };
  }

  app.delete("/api/objects/delete", async (req, res) => {
    try {
      const { objectPath } = req.body;

      if (!objectPath) {
        return res.status(400).json({ error: "Missing required field: objectPath" });
      }

      // Only allow deletion of object paths (security check)
      if (!objectPath.startsWith("/objects/")) {
        return res.status(400).json({ error: "Invalid object path" });
      }

      const result = await objectStorageService.deleteObjectEntity(objectPath);
      
      if (result.success) {
        res.json({ success: true, message: "Object deleted successfully", reason: result.reason });
      } else {
        res.status(500).json({ error: "Failed to delete object", reason: result.reason });
      }
    } catch (error) {
      console.error("Error deleting object:", error);
      if (error instanceof ObjectNotFoundError) {
        // Object doesn't exist, treat as success
        return res.json({ success: true, message: "Object already deleted" });
      }
      return res.status(500).json({ error: "Failed to delete object" });
    }
  });
}

