import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  Min,
  ValidateIf,
} from "class-validator";
import { Category } from "../../generated/prisma/client.js";
import {
  isPresent,
  SLUG_MESSAGE,
  SLUG_PATTERN,
} from "../../utils/dto-helpers.js";

// #############################################################################
// homepage
// #############################################################################

export class CreateHomepageDTO {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title!: string;

  @IsInt()
  @Min(1)
  authorId!: number;

  @IsString()
  @MaxLength(255)
  @Matches(SLUG_PATTERN, { message: SLUG_MESSAGE })
  slug!: string;

  @IsString()
  @IsNotEmpty()
  heroImageUrl!: string;

  @IsEnum(Category)
  heroImageCategory!: Category;

  @IsInt()
  @Min(1)
  heroImageLocationId!: number;

  @IsOptional()
  @IsString()
  heroVideoUrl?: string | null;

  @IsOptional()
  @IsBoolean()
  isHomepage?: boolean;
}

export class UpdateHomepageDTO {
  @ValidateIf(isPresent)
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title?: string;

  @ValidateIf(isPresent)
  @IsInt()
  @Min(1)
  authorId?: number;

  @ValidateIf(isPresent)
  @IsString()
  @MaxLength(255)
  @Matches(SLUG_PATTERN, { message: SLUG_MESSAGE })
  slug?: string;

  @ValidateIf(isPresent)
  @IsString()
  @IsNotEmpty()
  heroImageUrl?: string;

  @ValidateIf(isPresent)
  @IsEnum(Category)
  heroImageCategory?: Category;

  @ValidateIf(isPresent)
  @IsInt()
  @Min(1)
  heroImageLocationId?: number;

  @IsOptional()
  @IsString()
  heroVideoUrl?: string | null;

  @ValidateIf(isPresent)
  @IsBoolean()
  isHomepage?: boolean;
}

// #############################################################################
// homepage gallery
// #############################################################################

export class CreateHomepageGalleryDTO {
  @IsString()
  @IsNotEmpty()
  imageUrl!: string;

  @IsEnum(Category)
  category!: Category;

  @IsInt()
  @Min(1)
  locationId!: number;

  // Defaults to the end of the homepage's current gallery when omitted.
  @IsOptional()
  @IsInt()
  @Min(0)
  sortOrder?: number;
}

export class UpdateHomepageGalleryDTO {
  @ValidateIf(isPresent)
  @IsString()
  @IsNotEmpty()
  imageUrl?: string;

  @ValidateIf(isPresent)
  @IsEnum(Category)
  category?: Category;

  @ValidateIf(isPresent)
  @IsInt()
  @Min(1)
  locationId?: number;

  @ValidateIf(isPresent)
  @IsInt()
  @Min(0)
  sortOrder?: number;
}
