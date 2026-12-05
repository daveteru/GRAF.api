import { IsBoolean, IsEmail, IsNotEmpty, IsOptional, IsString, MaxLength, MinLength } from "class-validator";

export class LoginDTO {
  @IsEmail()
  @IsNotEmpty()
  email!: string;

  // argon2 has no practical input limit, but capping it stops someone posting
  // a megabyte-long "password" to make the server hash it.
  @IsString()
  @MinLength(8)
  @MaxLength(72)
  @IsNotEmpty()
  password!: string;

  @IsOptional()
  @IsBoolean()
  rememberMe?: boolean;
}
