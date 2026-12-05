import { IsNotEmpty, IsString, MaxLength } from "class-validator";

export class CreateAuthorDTO {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  name!: string;
}

export class UpdateAuthorDTO {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  name!: string;
}
