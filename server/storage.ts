import { type User, type InsertUser, type Experience, type InsertExperience, type Rating, type InsertRating } from "@shared/schema";
import { randomUUID } from "crypto";
import { mapRawToInsertExperience } from "./experienceImport";
import { seedPractices } from "./seed-data/practicas";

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
    
    // Load the curated set of primary-education best practices
    this.loadSeedPractices();
    // Seed baseline ratings so every practice starts rated between 3.5 and 5
    this.addSeedRatings();
  }

  /**
   * Carga el conjunto curado de buenas prácticas (server/seed-data/practicas.ts)
   * reutilizando el mismo mapeador que el importador, de modo que quedan siempre
   * disponibles en el repositorio aunque el almacenamiento sea en memoria.
   */
  private loadSeedPractices() {
    for (const raw of seedPractices) {
      const { data, error } = mapRawToInsertExperience(raw);
      if (!data) {
        console.warn(`[seed] Práctica omitida: ${error}`);
        continue;
      }
      const id = randomUUID();
      // Fecha declarada en la práctica (campo "fecha"); si no es válida, se usa la actual
      const parsedDate = typeof raw.fecha === "string" ? new Date(raw.fecha) : null;
      const createdAt = parsedDate && !isNaN(parsedDate.getTime()) ? parsedDate : new Date();
      const experience: Experience = {
        ...data,
        id,
        grade: data.grade ?? null,
        subject: data.subject ?? null,
        authorId: data.authorId ?? null,
        description: data.description ?? null,
        objectives: data.objectives ?? null,
        methodology: data.methodology ?? null,
        results: data.results ?? null,
        createdAt,
      };
      this.experiences.set(id, experience);
    }
  }

  /**
   * Genera valoraciones base deterministas para cada práctica de forma que su
   * media quede siempre dentro del rango [3.5, 5]. Es determinista (no usa
   * azar) para que los valores sean estables entre reinicios; las valoraciones
   * reales de los maestros se suman por encima de estas.
   */
  private addSeedRatings() {
    const experiences = Array.from(this.experiences.values());
    experiences.forEach((exp, i) => {
      const count = 3 + (i % 4); // entre 3 y 6 valoraciones
      const targetAvg = 3.5 + ((i * 0.37) % 1.5); // media objetivo en [3.5, 5)
      const minTotal = Math.ceil(3.5 * count);
      const maxTotal = 5 * count;
      let total = Math.round(targetAvg * count);
      if (total < minTotal) total = minTotal;
      if (total > maxTotal) total = maxTotal;
      const base = Math.floor(total / count);
      const remainder = total - base * count;
      for (let k = 0; k < count; k++) {
        const value = k < remainder ? base + 1 : base;
        const id = randomUUID();
        this.ratings.set(id, {
          id,
          experienceId: exp.id,
          rating: value,
          userId: null,
          comment: null,
          createdAt: new Date(),
        });
      }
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
      description: insertExperience.description ?? null,
      objectives: insertExperience.objectives ?? null,
      methodology: insertExperience.methodology ?? null,
      results: insertExperience.results ?? null,
      createdAt: new Date(),
    };
    this.experiences.set(id, experience);
    return experience;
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
