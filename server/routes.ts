import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";

export async function registerRoutes(app: Express): Promise<Server> {
  // Experience routes
  app.get("/api/experiences", async (req, res) => {
    try {
      const { area, grade, subject } = req.query;
      
      let experiences;
      if (area) {
        experiences = await storage.getExperiencesByArea(
          area as string, 
          grade as string | undefined, 
          subject as string | undefined
        );
      } else {
        experiences = await storage.getExperiences();
      }
      
      res.json(experiences);
    } catch (error) {
      console.error("Error fetching experiences:", error);
      res.status(500).json({ error: "Failed to fetch experiences" });
    }
  });

  app.get("/api/experiences/:id", async (req, res) => {
    try {
      const experience = await storage.getExperience(req.params.id);
      if (!experience) {
        return res.status(404).json({ error: "Experience not found" });
      }
      res.json(experience);
    } catch (error) {
      console.error("Error fetching experience:", error);
      res.status(500).json({ error: "Failed to fetch experience" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
