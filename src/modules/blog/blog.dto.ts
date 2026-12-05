import {
  IsDateString,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  Min,
  ValidateIf,
} from "class-validator";
import { BlogContentType, BlogStatus } from "../../generated/prisma/client.js";
import {
  isPresent,
  SLUG_MESSAGE,
  SLUG_PATTERN,
} from "../../utils/dto-helpers.js";

// #############################################################################
// blog
// #############################################################################

export class CreateBlogDTO {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title!: string;

  @IsString()
  @MaxLength(255)
  @Matches(SLUG_PATTERN, { message: SLUG_MESSAGE })
  slug!: string;

  @IsString()
  @IsNotEmpty()
  heroImageUrl!: string;

  @IsInt()
  @Min(1)
  authorId!: number;

  // Defaults to DRAFT.
  @IsOptional()
  @IsEnum(BlogStatus)
  status?: BlogStatus;

  // ISO 8601. When omitted and status is PUBLISHED, it is stamped with now.
  @IsOptional()
  @IsDateString()
  publishedAt?: string | null;
}

export class UpdateBlogDTO {
  @ValidateIf(isPresent)
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title?: string;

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
  @IsInt()
  @Min(1)
  authorId?: number;

  @ValidateIf(isPresent)
  @IsEnum(BlogStatus)
  status?: BlogStatus;

  @IsOptional()
  @IsDateString()
  publishedAt?: string | null;
}

// #############################################################################
// blog content
// #############################################################################

// contentData's shape depends on contentType; it is checked field-by-field in
// BlogService (parseContentData) — class-validator can't express "this
// object's shape depends on that sibling enum" without reflect-metadata.
export class CreateBlogContentDTO {
  @IsEnum(BlogContentType)
  contentType!: BlogContentType;

  @IsObject()
  contentData!: Record<string, unknown>;

  // Defaults to the end of the blog's current content when omitted.
  @IsOptional()
  @IsInt()
  @Min(0)
  sortOrder?: number;
}

export class UpdateBlogContentDTO {
  @ValidateIf(isPresent)
  @IsEnum(BlogContentType)
  contentType?: BlogContentType;

  @ValidateIf(isPresent)
  @IsObject()
  contentData?: Record<string, unknown>;

  @ValidateIf(isPresent)
  @IsInt()
  @Min(0)
  sortOrder?: number;
}
