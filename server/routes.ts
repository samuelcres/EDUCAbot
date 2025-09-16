import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertRatingSchema, insertExperienceSchema } from "@shared/schema";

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

  app.post("/api/experiences", async (req, res) => {
    try {
      // Validate the request body
      const validatedData = insertExperienceSchema.parse(req.body);
      
      // Create the experience
      const experience = await storage.createExperience(validatedData);
      
      res.status(201).json(experience);
    } catch (error) {
      console.error("Error creating experience:", error);
      if (error instanceof Error && error.name === 'ZodError') {
        return res.status(400).json({ 
          error: "Invalid experience data", 
          details: (error as any).errors 
        });
      }
      res.status(500).json({ error: "Failed to create experience" });
    }
  });

  // Rating routes
  app.post("/api/ratings", async (req, res) => {
    try {
      // Validate the request body
      const validatedData = insertRatingSchema.parse(req.body);
      
      // Create the rating
      const rating = await storage.createRating(validatedData);
      
      res.status(201).json(rating);
    } catch (error) {
      console.error("Error creating rating:", error);
      if (error instanceof Error && error.name === 'ZodError') {
        return res.status(400).json({ 
          error: "Invalid rating data", 
          details: (error as any).errors 
        });
      }
      res.status(500).json({ error: "Failed to create rating" });
    }
  });

  app.get("/api/ratings/average", async (req, res) => {
    try {
      const { experienceIds } = req.query;
      
      if (!experienceIds) {
        return res.status(400).json({ error: "experienceIds parameter is required" });
      }
      
      // Parse experienceIds - can be a single ID or comma-separated list
      const idsArray = typeof experienceIds === 'string' 
        ? experienceIds.split(',').map(id => id.trim()).filter(Boolean)
        : [];
      
      if (idsArray.length === 0) {
        return res.json({});
      }
      
      const averages = await storage.getAverageRatings(idsArray);
      res.json(averages);
    } catch (error) {
      console.error("Error fetching average ratings:", error);
      res.status(500).json({ error: "Failed to fetch average ratings" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
