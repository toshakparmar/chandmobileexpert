import { Controller, Get, HttpCode, HttpStatus } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';

@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  async getAnalytics() {
    return this.analyticsService.getAnalytics();
  }
}
