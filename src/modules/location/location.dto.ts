import { IsNotEmpty, IsString, MaxLength } from "class-validator";

export class CreateLocationDTO {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  name!: string;
}

export class UpdateLocationDTO {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  name!: string;
}
