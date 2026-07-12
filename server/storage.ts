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
    
    // Add some sample experiences for testing
    this.addSampleExperiences();
    // Load the curated set of primary-education best practices
    this.loadSeedPractices();
    this.addSampleRatings();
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
        createdAt: new Date(),
      };
      this.experiences.set(id, experience);
    }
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
        description: "Detecté que varios alumnos con dificultades lectoras no lograban retener la información de los textos, por lo que diseñé una secuencia de actividades basada en mapas conceptuales y técnicas de visualización. La justificación es que el aprendizaje visual facilita la comprensión en estos perfiles.",
        objectives: "Mejorar la comprensión lectora del alumnado con dificultades específicas. Desarrollar estrategias de organización de la información. Aumentar la autonomía lectora.",
        methodology: "Se trabajó con mapas conceptuales elaborados conjuntamente al inicio de cada texto. Se usaron imágenes y códigos de colores para categorizar ideas principales y secundarias. Las sesiones alternaban lectura individual con puesta en común en parejas.",
        results: "Al cabo de un trimestre, la comprensión lectora mejoró aproximadamente un 40% según las pruebas de control. El alumnado mostró mayor confianza en las actividades de lectura y redujo los errores de interpretación.",
        createdAt: new Date("2024-01-15"),
      },
      {
        title: "Gamificación en matemáticas: uso de juegos de mesa",
        content: "Desarrollé un sistema de gamificación usando juegos de mesa para enseñar operaciones básicas. Los estudiantes mostraron mayor motivación y mejores resultados en las evaluaciones.",
        area: "metodologia",
        grade: "2",
        subject: "Matemáticas",
        authorId: null,
        description: "El alumnado de 2º mostraba rechazo hacia las actividades de cálculo repetitivo. Decidí incorporar juegos de mesa adaptados para practicar operaciones básicas de forma lúdica y significativa, justificándolo en el aprendizaje por el juego.",
        objectives: "Aumentar la motivación del alumnado hacia las matemáticas. Practicar las operaciones básicas de suma y resta en contextos significativos. Fomentar el trabajo cooperativo.",
        methodology: "Se diseñaron tres juegos de mesa adaptados: un parchís con operaciones, una ruleta de cálculo mental y un juego de cartas de equivalencias. Se dedicaron dos sesiones semanales durante seis semanas, alternando juego libre supervisado con reflexión metacognitiva.",
        results: "Los estudiantes mostraron una mayor motivación y participación activa. Las calificaciones en las evaluaciones mejoraron un 25% respecto al trimestre anterior. Se redujo significativamente el número de alumnos con dificultades en operaciones básicas.",
        createdAt: new Date("2024-02-10"),
      },
      {
        title: "Técnicas de relajación para mejorar la convivencia",
        content: "Implementé técnicas de mindfulness y respiración al inicio de cada jornada escolar. Se redujo significativamente el número de conflictos en el aula y mejoró el ambiente de aprendizaje.",
        area: "convivencia",
        grade: "4",
        subject: "Educación en Valores Cívicos y Éticos",
        authorId: null,
        description: "Observé que muchos conflictos del aula surgían en los primeros minutos de la mañana, cuando el alumnado llegaba alterado. Implementé una rutina de mindfulness y respiración al inicio de la jornada para crear un clima calmado y propicio al aprendizaje.",
        objectives: "Reducir la frecuencia de conflictos durante la jornada escolar. Dotar al alumnado de herramientas de autorregulación emocional. Mejorar el clima de convivencia del aula.",
        methodology: "Cada mañana se dedicaban 10 minutos a: ejercicios de respiración guiada, visualización positiva y una reflexión breve sobre el bienestar del grupo. Se usaron recursos de audio y vídeo de mindfulness adaptados a primaria.",
        results: "El número de partes de incidencias se redujo en un 60% en el segundo trimestre. El propio alumnado comenzó a solicitar las sesiones cuando percibía tensión en el grupo. Los tutores de otras clases mostraron interés en replicar la práctica.",
        createdAt: new Date("2024-03-05"),
      },
      {
        title: "Evaluación formativa continua con rúbricas visuales",
        content: "Creé un sistema de rúbricas visuales que permite a los estudiantes autoevaluar su progreso diariamente. Esto aumentó su autonomía y comprensión de los objetivos de aprendizaje.",
        area: "evaluacion",
        grade: "5",
        subject: "Ciencias de la Naturaleza",
        authorId: null,
        description: "El alumnado de 5º no comprendía con claridad qué se esperaba de ellos en cada tarea. Diseñé rúbricas visuales con iconos y colores para que pudieran autoevaluar su trabajo diariamente, devolviendo el protagonismo del aprendizaje al estudiante.",
        objectives: "Desarrollar la capacidad de autoevaluación del alumnado. Hacer transparentes los criterios de evaluación. Fomentar la autonomía y la responsabilidad sobre el propio aprendizaje.",
        methodology: "Se crearon rúbricas con tres niveles (inicio, desarrollo, consolidación) representados con colores e iconos. Al final de cada sesión, los alumnos marcaban su nivel y justificaban brevemente su elección. La maestra revisaba y daba retroalimentación escrita.",
        results: "El alumnado aumentó su comprensión de los objetivos de aprendizaje y su capacidad para identificar sus propios errores. Las notas finales mejoraron y, sobre todo, se observó una mayor implicación y responsabilidad en el proceso de aprendizaje.",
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
      description: insertExperience.description ?? null,
      objectives: insertExperience.objectives ?? null,
      methodology: insertExperience.methodology ?? null,
      results: insertExperience.results ?? null,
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
        comment: null,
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
