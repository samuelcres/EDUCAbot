import { type User, type InsertUser, type Experience, type InsertExperience, type Rating, type InsertRating } from "@shared/schema";
import { randomUUID } from "crypto";
import pg from "pg";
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
  /** Resumen de valoraciones reales: media, número y últimos comentarios por experiencia. */
  getRatingsSummary(): Promise<Record<string, RatingSummary>>;
}

export type RatingSummary = { average: number; count: number; comments: string[] };

function summarize(ratings: Rating[]): Record<string, RatingSummary> {
  const out: Record<string, RatingSummary> = {};
  const sorted = [...ratings].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  for (const r of sorted) {
    const o = (out[r.experienceId] ??= { average: 0, count: 0, comments: [] });
    o.average += r.rating;
    o.count++;
    if (r.comment && o.comments.length < 5) o.comments.push(r.comment);
  }
  for (const k in out) out[k].average = Math.round((out[k].average / out[k].count) * 10) / 10;
  return out;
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

  async getRatingsSummary(): Promise<Record<string, RatingSummary>> {
    return summarize(Array.from(this.ratings.values()));
  }
}

/**
 * Almacenamiento persistente en PostgreSQL (se usa siempre que exista DATABASE_URL).
 * Crea las tablas si no existen y, si el repositorio está vacío, carga las prácticas
 * curadas de server/seed-data/practicas.ts. No genera valoraciones ficticias: solo
 * se guardan las que emiten los docentes.
 */
export class DbStorage implements IStorage {
  private pool: pg.Pool;
  private ready: Promise<void>;

  constructor(url: string) {
    this.pool = new pg.Pool({
      connectionString: url,
      ssl: /localhost|127\.0\.0\.1|sslmode=disable/.test(url) ? undefined : { rejectUnauthorized: false },
      max: 5,
    });
    this.ready = this.init();
  }

  private async init() {
    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id varchar PRIMARY KEY DEFAULT gen_random_uuid(),
        username text NOT NULL UNIQUE,
        password text NOT NULL
      );
      CREATE TABLE IF NOT EXISTS experiences (
        id varchar PRIMARY KEY DEFAULT gen_random_uuid(),
        title text NOT NULL,
        content text NOT NULL,
        area text NOT NULL,
        grade text,
        subject text,
        author_id varchar,
        description text,
        objectives text,
        methodology text,
        results text,
        created_at timestamp NOT NULL DEFAULT now()
      );
      CREATE TABLE IF NOT EXISTS ratings (
        id varchar PRIMARY KEY DEFAULT gen_random_uuid(),
        experience_id varchar NOT NULL,
        user_id varchar,
        rating integer NOT NULL,
        comment text,
        created_at timestamp NOT NULL DEFAULT now()
      );
    `);
    const { rows } = await this.pool.query("SELECT count(*)::int AS n FROM experiences");
    if (rows[0].n === 0) {
      for (const raw of seedPractices) {
        const { data } = mapRawToInsertExperience(raw);
        if (!data) continue;
        const parsed = typeof (raw as any).fecha === "string" ? new Date((raw as any).fecha) : null;
        const createdAt = parsed && !isNaN(parsed.getTime()) ? parsed : new Date();
        await this.insertExperience(data, createdAt);
      }
      console.log(`[db] Repositorio inicializado con ${seedPractices.length} prácticas curadas`);
    }
  }

  private toExperience(r: any): Experience {
    return {
      id: r.id, title: r.title, content: r.content, area: r.area, grade: r.grade, subject: r.subject,
      authorId: r.author_id, description: r.description, objectives: r.objectives,
      methodology: r.methodology, results: r.results, createdAt: r.created_at,
    };
  }

  private toRating(r: any): Rating {
    return { id: r.id, experienceId: r.experience_id, userId: r.user_id, rating: r.rating, comment: r.comment, createdAt: r.created_at };
  }

  private async insertExperience(e: InsertExperience, createdAt = new Date()): Promise<Experience> {
    const { rows } = await this.pool.query(
      `INSERT INTO experiences (title, content, area, grade, subject, author_id, description, objectives, methodology, results, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *`,
      [e.title, e.content, e.area, e.grade ?? null, e.subject ?? null, e.authorId ?? null, e.description ?? null,
       e.objectives ?? null, e.methodology ?? null, e.results ?? null, createdAt],
    );
    return this.toExperience(rows[0]);
  }

  async getUser(id: string) {
    await this.ready;
    const { rows } = await this.pool.query("SELECT * FROM users WHERE id=$1", [id]);
    return rows[0];
  }
  async getUserByUsername(username: string) {
    await this.ready;
    const { rows } = await this.pool.query("SELECT * FROM users WHERE username=$1", [username]);
    return rows[0];
  }
  async createUser(u: InsertUser): Promise<User> {
    await this.ready;
    const { rows } = await this.pool.query("INSERT INTO users (username, password) VALUES ($1,$2) RETURNING *", [u.username, u.password]);
    return rows[0];
  }
  async getExperiences() {
    await this.ready;
    const { rows } = await this.pool.query("SELECT * FROM experiences ORDER BY created_at DESC");
    return rows.map((r) => this.toExperience(r));
  }
  async getExperiencesByArea(area: string, grade?: string, subject?: string) {
    await this.ready;
    const { rows } = await this.pool.query(
      "SELECT * FROM experiences WHERE area=$1 AND ($2::text IS NULL OR grade=$2) AND ($3::text IS NULL OR subject=$3) ORDER BY created_at DESC",
      [area, grade ?? null, subject ?? null],
    );
    return rows.map((r) => this.toExperience(r));
  }
  async getExperience(id: string) {
    await this.ready;
    const { rows } = await this.pool.query("SELECT * FROM experiences WHERE id=$1", [id]);
    return rows[0] ? this.toExperience(rows[0]) : undefined;
  }
  async createExperience(e: InsertExperience) {
    await this.ready;
    return this.insertExperience(e);
  }
  async createRating(r: InsertRating): Promise<Rating> {
    await this.ready;
    const { rows } = await this.pool.query(
      "INSERT INTO ratings (experience_id, user_id, rating, comment) VALUES ($1,$2,$3,$4) RETURNING *",
      [r.experienceId, r.userId ?? null, r.rating, r.comment ?? null],
    );
    return this.toRating(rows[0]);
  }
  async getRatingsForExperience(experienceId: string) {
    await this.ready;
    const { rows } = await this.pool.query("SELECT * FROM ratings WHERE experience_id=$1", [experienceId]);
    return rows.map((r) => this.toRating(r));
  }
  async getAverageRating(experienceId: string) {
    const list = await this.getRatingsForExperience(experienceId);
    if (!list.length) return 0;
    return Math.round((list.reduce((a, r) => a + r.rating, 0) / list.length) * 10) / 10;
  }
  async getAverageRatings(ids: string[]) {
    const all = await this.getRatingsSummary();
    const out: Record<string, number> = {};
    for (const id of ids) if (all[id]) out[id] = all[id].average;
    return out;
  }
  async getRatingsSummary() {
    await this.ready;
    const { rows } = await this.pool.query("SELECT * FROM ratings");
    return summarize(rows.map((r) => this.toRating(r)));
  }
}

export const storage: IStorage = process.env.DATABASE_URL
  ? new DbStorage(process.env.DATABASE_URL)
  : new MemStorage();
if (!process.env.DATABASE_URL) {
  console.warn("[storage] Sin DATABASE_URL: las experiencias se guardan solo en memoria y se perderán al reiniciar.");
}
