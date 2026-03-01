import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { CreateAnalyticsDto } from './dto/create-analytics.dto';
import { FilterParams } from './analytics.model';
import { AnalyticsGateway } from './analytics.gateway';

@Controller('analytics')
export class AnalyticsController {
  constructor(
    private readonly analyticsService: AnalyticsService,
    private readonly analyticsGateway: AnalyticsGateway,
  ) {}

  @Get()
  findAll(@Query() query: FilterParams) {
    return this.analyticsService.findAll(query);
  }

  @Get('summary')
  getSummary() {
    return this.analyticsService.getSummary();
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() dto: CreateAnalyticsDto) {
    const entry = this.analyticsService.create(dto);
    const summary = this.analyticsService.getSummary();

    // Broadcast new entry and updated summary to all WS clients
    this.analyticsGateway.emitNewEntry(entry);
    this.analyticsGateway.emitSummary(summary);

    return entry;
  }
}
