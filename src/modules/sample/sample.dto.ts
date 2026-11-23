import { IsNotEmpty, IsString, MaxLength } from "class-validator";

export class CreateSampleDTO {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  name!: string;
}
