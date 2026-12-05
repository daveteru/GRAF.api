import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  ValidateIf,
} from "class-validator";
import { isPresent } from "../../utils/dto-helpers.js";

// #############################################################################
// about us
// #############################################################################

// PUT /aboutus — the whole section is saved at once (created the first time,
// overwritten after that), so every field is required.
export class SaveAboutUsDTO {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title1!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title2!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  subtitle1!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  subtitle2!: string;

  @IsString()
  @IsNotEmpty()
  body1!: string;

  @IsString()
  @IsNotEmpty()
  body2!: string;

  @IsString()
  @IsNotEmpty()
  image1Url!: string;

  @IsString()
  @IsNotEmpty()
  image2Url!: string;

  @IsString()
  @IsNotEmpty()
  image3Url!: string;

  @IsString()
  @IsNotEmpty()
  image4Url!: string;
}

// #############################################################################
// about us additional images
// #############################################################################

export class CreateAboutUsImageDTO {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  name!: string;

  @IsString()
  @IsNotEmpty()
  imageUrl!: string;

  // Defaults to the end of the current list when omitted.
  @IsOptional()
  @IsInt()
  @Min(0)
  sortOrder?: number;
}

export class UpdateAboutUsImageDTO {
  @ValidateIf(isPresent)
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  name?: string;

  @ValidateIf(isPresent)
  @IsString()
  @IsNotEmpty()
  imageUrl?: string;

  @ValidateIf(isPresent)
  @IsInt()
  @Min(0)
  sortOrder?: number;
}
