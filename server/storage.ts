import { type User, type InsertUser, type Experience, type InsertExperience } from "@shared/schema";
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
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private experiences: Map<string, Experience>;

  constructor() {
    this.users = new Map();
    this.experiences = new Map();
    
    // Add some sample experiences for testing
    this.addSampleExperiences();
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
}

export const storage = new MemStorage();
