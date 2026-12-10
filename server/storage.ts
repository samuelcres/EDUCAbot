import { type User, type InsertUser, type Experience, type InsertExperience, type Rating, type InsertRating } from "@shared/schema";
import { randomUUID } from "crypto";
import pg from "pg";
import { mapRawToInsertExperience } from "./experienceImport";
import { seedPractices } from "./seed-data/practicas";
import { seedPracticesSecundaria, EJEMPLO_AUTHOR } from "./seed-data/practicas-secundaria";
import { seedFunciones } from "./seed-data/funciones";

/** Ejemplos ilustrativos de Secundaria: etapa, autoría «ejemplo», etiqueta y materia */
function mapEjemplo(raw: Record<string, unknown>): { data: InsertExperience; createdAt: Date } | null {
  const { data } = mapRawToInsertExperience(raw);
  if (!data) return null;
  const d = typeof raw.fecha === "string" ? new Date(raw.fecha) : new Date();
  return {
    data: { ...data, stage: "secundaria", authorId: EJEMPLO_AUTHOR, tags: ["ejemplo"], grade: typeof raw.ciclo === "string" ? raw.ciclo : null, subject: typeof raw.materia === "string" ? raw.materia : null },
    createdAt: isNaN(d.getTime()) ? new Date() : d,
  };
}

// modify the interface with any CRUD methods
// you might need

/** Centros de la prueba piloto, con códigos y nombres neutros que no revelan qué centros son */
export const PILOT_CIRCLES = [{ code: "CEN-A", name: "CEIP A" }, { code: "CEN-B", name: "IES B" }];
/** Huella MD5 de los códigos antiguos (con el nombre real del centro) → código neutro. Solo se guarda la huella, no el nombre. */
export const LEGACY_PILOT_MD5: Record<string, string> = {
  "249842dd6750802d39ec786019be2125": "CEN-A",
  "2c6b60b22bbdbaf5503433a847a6f3d6": "CEN-B",
};

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Experience CRUD methods
  /** Por defecto solo devuelve las publicadas; includeAll=true para moderación */
  getExperiences(includeAll?: boolean): Promise<Experience[]>;
  getExperiencesByArea(area: string, grade?: string, subject?: string): Promise<Experience[]>;
  getExperience(id: string, includeAll?: boolean): Promise<Experience | undefined>;
  createExperience(experience: InsertExperience, editHash?: string): Promise<Experience>;
  setExperienceStatus(id: string, status: string): Promise<Experience | undefined>;
  setCriteria(id: string, criteria: Record<string, unknown>): Promise<void>;
  /** Aportaciones cuya clave de edición (hash) coincide: «Mis aportaciones» */
  findByEditHashes(hashes: string[]): Promise<(Experience & { editHash: string })[]>;
  /** Actualiza campos si el hash de la clave coincide; devuelve undefined si no */
  updateOwn(id: string, editHash: string, patch: Partial<InsertExperience> & { status?: string }): Promise<Experience | undefined>;
  
  // Rating CRUD methods
  /** Si llega userId (identificador anónimo de dispositivo), sustituye su valoración anterior */
  createRating(rating: InsertRating): Promise<Rating>;
  getRatingsForExperience(experienceId: string): Promise<Rating[]>;
  getAverageRating(experienceId: string): Promise<number>;
  getAverageRatings(experienceIds: string[]): Promise<Record<string, number>>;
  /** Resumen de valoraciones reales: media, número y últimos comentarios por experiencia. */
  getRatingsSummary(): Promise<Record<string, RatingSummary>>;
}

export type RatingSummary = { average: number; count: number; comments: string[]; tried: number };

/** Completa los campos opcionales de una experiencia nueva */
function buildExperience(e: InsertExperience, id: string, createdAt: Date): Experience {
  return {
    ...e,
    id,
    grade: e.grade ?? null,
    subject: e.subject ?? null,
    authorId: e.authorId ?? null,
    description: e.description ?? null,
    objectives: e.objectives ?? null,
    methodology: e.methodology ?? null,
    results: e.results ?? null,
    kind: e.kind ?? "experiencia",
    fields: e.fields ?? null,
    criteria: e.criteria ?? null,
    tags: e.tags ?? null,
    parentId: e.parentId ?? null,
    status: e.status ?? "publicada",
    stage: e.stage ?? "primaria",
    createdAt,
  };
}

function summarize(ratings: Rating[]): Record<string, RatingSummary> {
  const out: Record<string, RatingSummary> = {};
  const sorted = [...ratings].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  for (const r of sorted) {
    const o = (out[r.experienceId] ??= { average: 0, count: 0, comments: [], tried: 0 });
    o.average += r.rating;
    o.count++;
    if (r.tried) o.tried++;
    if (r.comment && o.comments.length < 5) o.comments.push(r.comment);
  }
  for (const k in out) out[k].average = Math.round((out[k].average / out[k].count) * 10) / 10;
  return out;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private experiences: Map<string, Experience>;
  private editHashes = new Map<string, string>();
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
      this.experiences.set(id, buildExperience(data, id, createdAt));
    }
    for (const raw of seedPracticesSecundaria) {
      const m = mapEjemplo(raw);
      if (m) { const id = randomUUID(); this.experiences.set(id, buildExperience(m.data, id, m.createdAt)); }
    }
    for (const m of seedFunciones) { const id = randomUUID(); this.experiences.set(id, buildExperience(m.data, id, m.createdAt)); }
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

  async getExperiences(includeAll = false): Promise<Experience[]> {
    return Array.from(this.experiences.values()).filter((e) => includeAll || e.status === "publicada").sort(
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

  async getExperience(id: string, includeAll = false): Promise<Experience | undefined> {
    const e = this.experiences.get(id);
    return e && (includeAll || e.status === "publicada") ? e : undefined;
  }

  async setCriteria(id: string, criteria: Record<string, unknown>) {
    const e = this.experiences.get(id);
    if (e) e.criteria = criteria;
  }

  async setExperienceStatus(id: string, status: string): Promise<Experience | undefined> {
    const e = this.experiences.get(id);
    if (!e) return undefined;
    e.status = status;
    return e;
  }

  async findByEditHashes(hashes: string[]) {
    const out: (Experience & { editHash: string })[] = [];
    for (const [id, h] of Array.from(this.editHashes)) if (hashes.includes(h)) { const e = this.experiences.get(id); if (e) out.push({ ...e, editHash: h }); }
    return out;
  }

  async updateOwn(id: string, editHash: string, patch: Partial<InsertExperience> & { status?: string }) {
    const e = this.experiences.get(id);
    if (!e || this.editHashes.get(id) !== editHash) return undefined;
    Object.assign(e, Object.fromEntries(Object.entries(patch).filter(([, v]) => v !== undefined)));
    return e;
  }

  async createExperience(insertExperience: InsertExperience, editHash?: string): Promise<Experience> {
    const id = randomUUID();
    const experience = buildExperience(insertExperience, id, new Date());
    this.experiences.set(id, experience);
    if (editHash) this.editHashes.set(id, editHash);
    return experience;
  }

  async createRating(insertRating: InsertRating): Promise<Rating> {
    if (insertRating.userId) {
      for (const [k, r] of Array.from(this.ratings)) {
        if (r.userId === insertRating.userId && r.experienceId === insertRating.experienceId) this.ratings.delete(k);
      }
    }
    const id = randomUUID();
    const rating: Rating = {
      ...insertRating,
      id,
      userId: insertRating.userId ?? null,
      comment: insertRating.comment ?? null,
      tried: insertRating.tried ?? false,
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
    // Migración incremental (idempotente): columnas de la escalera de madurez,
    // moderación y valoraciones únicas por dispositivo anónimo
    await this.pool.query(`
      ALTER TABLE experiences ADD COLUMN IF NOT EXISTS kind text NOT NULL DEFAULT 'experiencia';
      ALTER TABLE experiences ADD COLUMN IF NOT EXISTS fields jsonb;
      ALTER TABLE experiences ADD COLUMN IF NOT EXISTS criteria jsonb;
      ALTER TABLE experiences ADD COLUMN IF NOT EXISTS tags text[];
      ALTER TABLE experiences ADD COLUMN IF NOT EXISTS parent_id varchar;
      ALTER TABLE experiences ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'publicada';
      ALTER TABLE ratings ADD COLUMN IF NOT EXISTS tried boolean NOT NULL DEFAULT false;
      ALTER TABLE experiences ADD COLUMN IF NOT EXISTS stage text NOT NULL DEFAULT 'primaria';
      ALTER TABLE experiences ADD COLUMN IF NOT EXISTS edit_hash varchar;
      CREATE UNIQUE INDEX IF NOT EXISTS ratings_user_experience_uq
        ON ratings (experience_id, user_id) WHERE user_id IS NOT NULL;
    `);
    // Migración: aportaciones de los centros piloto pasan a los códigos neutros
    for (const [hash, code] of Object.entries(LEGACY_PILOT_MD5))
      await this.pool.query(
        `UPDATE experiences SET fields = jsonb_set(fields, '{circulo}', to_jsonb($2::text)) WHERE fields ? 'circulo' AND md5(fields->>'circulo') = $1`,
        [hash, code],
      );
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
    const ej = await this.pool.query("SELECT count(*)::int AS n FROM experiences WHERE author_id=$1", [EJEMPLO_AUTHOR]);
    if (ej.rows[0].n === 0) {
      for (const raw of seedPracticesSecundaria) { const m = mapEjemplo(raw); if (m) await this.insertExperience(m.data, m.createdAt); }
      console.log(`[db] Añadidos ${seedPracticesSecundaria.length} ejemplos ilustrativos de Secundaria`);
    }
    // Ejemplos de funciones del centro: se añaden los que falten (por título) y se actualiza su función
    const have = await this.pool.query("SELECT title FROM experiences WHERE author_id=$1", [EJEMPLO_AUTHOR]);
    const titles = new Set(have.rows.map((r: any) => r.title));
    let added = 0;
    for (const m of seedFunciones) {
      if (titles.has(m.data.title)) {
        await this.pool.query("UPDATE experiences SET fields = $3::jsonb WHERE author_id=$1 AND title=$2", [EJEMPLO_AUTHOR, m.data.title, JSON.stringify(m.data.fields)]);
      } else { await this.insertExperience(m.data, m.createdAt); added++; }
    }
    if (added) console.log(`[db] Añadidos ${added} ejemplos ilustrativos de funciones del centro`);
  }

  private toExperience(r: any): Experience {
    return {
      id: r.id, title: r.title, content: r.content, area: r.area, grade: r.grade, subject: r.subject,
      authorId: r.author_id, description: r.description, objectives: r.objectives,
      methodology: r.methodology, results: r.results,
      kind: r.kind ?? "experiencia", fields: r.fields ?? null, criteria: r.criteria ?? null,
      tags: r.tags ?? null, parentId: r.parent_id ?? null, status: r.status ?? "publicada", stage: r.stage ?? "primaria",
      createdAt: r.created_at,
    };
  }

  private toRating(r: any): Rating {
    return { id: r.id, experienceId: r.experience_id, userId: r.user_id, rating: r.rating, comment: r.comment, tried: !!r.tried, createdAt: r.created_at };
  }

  private async insertExperience(e: InsertExperience, createdAt = new Date(), editHash?: string): Promise<Experience> {
    const { rows } = await this.pool.query(
      `INSERT INTO experiences (title, content, area, grade, subject, author_id, description, objectives, methodology, results, created_at,
         kind, fields, criteria, tags, parent_id, status, stage, edit_hash)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19) RETURNING *`,
      [e.title, e.content, e.area, e.grade ?? null, e.subject ?? null, e.authorId ?? null, e.description ?? null,
       e.objectives ?? null, e.methodology ?? null, e.results ?? null, createdAt,
       e.kind ?? "experiencia", e.fields ? JSON.stringify(e.fields) : null, e.criteria ? JSON.stringify(e.criteria) : null,
       e.tags ?? null, e.parentId ?? null, e.status ?? "publicada", e.stage ?? "primaria", editHash ?? null],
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
  async getExperiences(includeAll = false) {
    await this.ready;
    const { rows } = await this.pool.query(
      `SELECT * FROM experiences ${includeAll ? "" : "WHERE status='publicada'"} ORDER BY created_at DESC`,
    );
    return rows.map((r) => this.toExperience(r));
  }
  async getExperiencesByArea(area: string, grade?: string, subject?: string) {
    await this.ready;
    const { rows } = await this.pool.query(
      "SELECT * FROM experiences WHERE status='publicada' AND area=$1 AND ($2::text IS NULL OR grade=$2) AND ($3::text IS NULL OR subject=$3) ORDER BY created_at DESC",
      [area, grade ?? null, subject ?? null],
    );
    return rows.map((r) => this.toExperience(r));
  }
  async getExperience(id: string, includeAll = false) {
    await this.ready;
    const { rows } = await this.pool.query(
      `SELECT * FROM experiences WHERE id=$1 ${includeAll ? "" : "AND status='publicada'"}`,
      [id],
    );
    return rows[0] ? this.toExperience(rows[0]) : undefined;
  }
  async setCriteria(id: string, criteria: Record<string, unknown>) {
    await this.ready;
    await this.pool.query("UPDATE experiences SET criteria=$2 WHERE id=$1", [id, JSON.stringify(criteria)]);
  }
  async setExperienceStatus(id: string, status: string) {
    await this.ready;
    const { rows } = await this.pool.query("UPDATE experiences SET status=$2 WHERE id=$1 RETURNING *", [id, status]);
    return rows[0] ? this.toExperience(rows[0]) : undefined;
  }
  async createExperience(e: InsertExperience, editHash?: string) {
    await this.ready;
    return this.insertExperience(e, new Date(), editHash);
  }
  async findByEditHashes(hashes: string[]) {
    await this.ready;
    if (!hashes.length) return [];
    const { rows } = await this.pool.query("SELECT * FROM experiences WHERE edit_hash = ANY($1::varchar[]) ORDER BY created_at DESC", [hashes]);
    return rows.map((r) => ({ ...this.toExperience(r), editHash: r.edit_hash as string }));
  }
  async updateOwn(id: string, editHash: string, patch: Partial<InsertExperience> & { status?: string }) {
    await this.ready;
    const cols: Record<string, string> = { title: "title", content: "content", area: "area", grade: "grade", subject: "subject", description: "description",
      objectives: "objectives", methodology: "methodology", results: "results", fields: "fields", tags: "tags", stage: "stage", status: "status" };
    const sets: string[] = []; const vals: unknown[] = [id, editHash];
    for (const [k, c] of Object.entries(cols)) {
      const v = (patch as Record<string, unknown>)[k];
      if (v === undefined) continue;
      vals.push(k === "fields" && v ? JSON.stringify(v) : v);
      sets.push(`${c}=$${vals.length}`);
    }
    if (!sets.length) return this.getExperience(id, true);
    const { rows } = await this.pool.query(`UPDATE experiences SET ${sets.join(", ")} WHERE id=$1 AND edit_hash=$2 RETURNING *`, vals);
    return rows[0] ? this.toExperience(rows[0]) : undefined;
  }
  async createRating(r: InsertRating): Promise<Rating> {
    await this.ready;
    const { rows } = await this.pool.query(
      `INSERT INTO ratings (experience_id, user_id, rating, comment, tried) VALUES ($1,$2,$3,$4,$5)
       ON CONFLICT (experience_id, user_id) WHERE user_id IS NOT NULL
       DO UPDATE SET rating=EXCLUDED.rating, comment=EXCLUDED.comment, tried=EXCLUDED.tried, created_at=now()
       RETURNING *`,
      [r.experienceId, r.userId ?? null, r.rating, r.comment ?? null, r.tried ?? false],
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
