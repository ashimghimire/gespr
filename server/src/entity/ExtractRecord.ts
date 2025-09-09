import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity()
export class ExtractRecord {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  url: string;

  @Column('text')
  instruction: string;

  @Column('simple-json')
  parsed_fields: string[];

  @Column('simple-json')
  extracted: Record<string, string>;

  @Column('simple-json')
  confidence: Record<string, number>;
}
