import { IsNotEmpty, IsString, MaxLength } from "class-validator";

// PUT /contactus — the whole section is saved at once (created the first
// time, overwritten after that), so every field is required.
export class SaveContactUsDTO {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  subtitle!: string;

  @IsString()
  @IsNotEmpty()
  imageUrl!: string;

  @IsString()
  @IsNotEmpty()
  body!: string;
}
