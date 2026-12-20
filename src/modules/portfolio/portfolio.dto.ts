import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  ValidateIf,
} from "class-validator";
import { Category } from "../../generated/prisma/client.js";
import { isPresent } from "../../utils/dto-helpers.js";

// #############################################################################
// portfolio
// #############################################################################

export class CreatePortfolioDTO {
  @IsInt()
  @Min(1)
  authorId!: number;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  location!: string;

  @IsEnum(Category)
  category!: Category;

  // Defaults to false, the light page.
  @IsOptional()
  @IsBoolean()
  isDarkMode?: boolean;
}

export class UpdatePortfolioDTO {
  @ValidateIf(isPresent)
  @IsInt()
  @Min(1)
  authorId?: number;

  @ValidateIf(isPresent)
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title?: string;

  @ValidateIf(isPresent)
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  location?: string;

  @ValidateIf(isPresent)
  @IsEnum(Category)
  category?: Category;

  @ValidateIf(isPresent)
  @IsBoolean()
  isDarkMode?: boolean;
}

// #############################################################################
// portfolio content
// #############################################################################

export class CreatePortfolioContentDTO {
  @IsString()
  @IsNotEmpty()
  imageUrl!: string;

  // Defaults to the end of the portfolio's current contents when omitted.
  @IsOptional()
  @IsInt()
  @Min(0)
  orderIndex?: number;

  // true moves the hero flag here from the portfolio's current hero image.
  @IsOptional()
  @IsBoolean()
  isHeroImage?: boolean;

  @IsOptional()
  @IsBoolean()
  isHighlight?: boolean;
}

export class UpdatePortfolioContentDTO {
  @ValidateIf(isPresent)
  @IsString()
  @IsNotEmpty()
  imageUrl?: string;

  @ValidateIf(isPresent)
  @IsInt()
  @Min(0)
  orderIndex?: number;

  @ValidateIf(isPresent)
  @IsBoolean()
  isHeroImage?: boolean;

  @ValidateIf(isPresent)
  @IsBoolean()
  isHighlight?: boolean;
}
