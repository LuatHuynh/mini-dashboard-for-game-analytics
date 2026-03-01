import {
  IsString,
  IsNumber,
  IsIn,
  IsNotEmpty,
  Min,
  IsOptional,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateAnalyticsDto {
  @IsString()
  @IsNotEmpty()
  game: string;

  @IsString()
  @IsNotEmpty()
  event: string;

  @IsNumber()
  @Min(0)
  @Type(() => Number)
  value: number;

  @IsIn(['ios', 'android', 'web'])
  platform: 'ios' | 'android' | 'web';

  @IsOptional()
  @IsString()
  timestamp?: string;
}
