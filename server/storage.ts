import { type User, type InsertUser, type Experience, type InsertExperience, type Rating, type InsertRating } from "@shared/schema";
import { randomUUID } from "crypto";

// modify the interface with any CRUD methods
// you might need

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Experience CRUD methods
  getExperiences(): Promise<Experience[]>;
  getExperiencesByArea(area: string, grade?: string, subject?: string): Promise<Experience[]>;
  getExperience(id: string): Promise<Experience | undefined>;
  createExperience(experience: InsertExperience): Promise<Experience>;
  
  // Rating CRUD methods
  createRating(rating: InsertRating): Promise<Rating>;
  getRatingsForExperience(experienceId: string): Promise<Rating[]>;
  getAverageRating(experienceId: string): Promise<number>;
  getAverageRatings(experienceIds: string[]): Promise<Record<string, number>>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private experiences: Map<string, Experience>;
  private ratings: Map<string, Rating>;

  constructor() {
    this.users = new Map();
    this.experiences = new Map();
    this.ratings = new Map();
    
    // Add some sample experiences for testing
    this.addSampleExperiences();
    this.addSampleRatings();
  }

  private addSampleExperiences() {
    const sampleExperiences: Omit<Experience, 'id'>[] = [
      {
        title: "Metodología de lectura comprensiva para alumnos con dificultades",
        content: "Implementé una metodología basada en mapas conceptuales y técnicas de visualización para ayudar a alumnos con dificultades de comprensión lectora. Los resultados fueron muy positivos, mejorando la comprensión en un 40% en un trimestre.",
        area: "diversidad",
        grade: "3",
        subject: "Lengua Castellana y Literatura",
        authorId: null,
        createdAt: new Date("2024-01-15"),
      },
      {
        title: "Gamificación en matemáticas: uso de juegos de mesa",
        content: "Desarrollé un sistema de gamificación usando juegos de mesa para enseñar operaciones básicas. Los estudiantes mostraron mayor motivación y mejores resultados en las evaluaciones.",
        area: "metodologia",
        grade: "2",
        subject: "Matemáticas",
        authorId: null,
        createdAt: new Date("2024-02-10"),
      },
      {
        title: "Técnicas de relajación para mejorar la convivencia",
        content: "Implementé técnicas de mindfulness y respiración al inicio de cada jornada escolar. Se redujo significativamente el número de conflictos en el aula y mejoró el ambiente de aprendizaje.",
        area: "convivencia",
        grade: "4",
        subject: "Educación en Valores Cívicos y Éticos",
        authorId: null,
        createdAt: new Date("2024-03-05"),
      },
      {
        title: "Evaluación formativa continua con rúbricas visuales",
        content: "Creé un sistema de rúbricas visuales que permite a los estudiantes autoevaluar su progreso diariamente. Esto aumentó su autonomía y comprensión de los objetivos de aprendizaje.",
        area: "evaluacion",
        grade: "5",
        subject: "Ciencias de la Naturaleza",
        authorId: null,
        createdAt: new Date("2024-03-20"),
      }
    ];

    sampleExperiences.forEach(exp => {
      const id = randomUUID();
      this.experiences.set(id, { ...exp, id });
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getExperiences(): Promise<Experience[]> {
    return Array.from(this.experiences.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async getExperiencesByArea(area: string, grade?: string, subject?: string): Promise<Experience[]> {
    const allExperiences = await this.getExperiences();
    return allExperiences.filter(exp => {
      const matchesArea = exp.area === area;
      const matchesGrade = !grade || exp.grade === grade;
      const matchesSubject = !subject || exp.subject === subject;
      return matchesArea && matchesGrade && matchesSubject;
    });
  }

  async getExperience(id: string): Promise<Experience | undefined> {
    return this.experiences.get(id);
  }

  async createExperience(insertExperience: InsertExperience): Promise<Experience> {
    const id = randomUUID();
    const experience: Experience = {
      ...insertExperience,
      id,
      grade: insertExperience.grade ?? null,
      subject: insertExperience.subject ?? null,
      authorId: insertExperience.authorId ?? null,
      createdAt: new Date(),
    };
    this.experiences.set(id, experience);
    return experience;
  }

  private addSampleRatings() {
    // Add some sample ratings for existing experiences
    const experienceIds = Array.from(this.experiences.keys());
    const sampleRatings = [
      { experienceId: experienceIds[0], rating: 5, userId: null },
      { experienceId: experienceIds[0], rating: 4, userId: null },
      { experienceId: experienceIds[1], rating: 5, userId: null },
      { experienceId: experienceIds[2], rating: 3, userId: null },
      { experienceId: experienceIds[2], rating: 4, userId: null },
      { experienceId: experienceIds[2], rating: 5, userId: null },
    ];

    sampleRatings.forEach(rating => {
      const id = randomUUID();
      const fullRating: Rating = {
        ...rating,
        id,
        createdAt: new Date(),
      };
      this.ratings.set(id, fullRating);
    });
  }

  async createRating(insertRating: InsertRating): Promise<Rating> {
    const id = randomUUID();
    const rating: Rating = {
      ...insertRating,
      id,
      userId: insertRating.userId ?? null,
      comment: insertRating.comment ?? null,
      createdAt: new Date(),
    };
    this.ratings.set(id, rating);
    return rating;
  }

  async getRatingsForExperience(experienceId: string): Promise<Rating[]> {
    return Array.from(this.ratings.values()).filter(
      rating => rating.experienceId === experienceId
    );
  }

  async getAverageRating(experienceId: string): Promise<number> {
    const ratings = await this.getRatingsForExperience(experienceId);
    if (ratings.length === 0) return 0;
    
    const sum = ratings.reduce((acc, rating) => acc + rating.rating, 0);
    return Math.round((sum / ratings.length) * 10) / 10; // Round to 1 decimal place
  }

  async getAverageRatings(experienceIds: string[]): Promise<Record<string, number>> {
    const result: Record<string, number> = {};
    
    for (const experienceId of experienceIds) {
      const average = await this.getAverageRating(experienceId);
      if (average > 0) {
        result[experienceId] = average;
      }
    }
    
    return result;
  }
}

export const storage = new MemStorage();
