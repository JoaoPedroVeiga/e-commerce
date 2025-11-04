// src/stripe/stripe-mock.controller.ts - VERSÃO CORRIGIDA
import {
  Controller,
  Post,
  Get,
  Param,
  Body,
  UseGuards,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { StripeMockService } from './stripe-mock.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../common/decorators/get-user.decorator';

interface UserFromJwt {
  id: string;
  email: string;
  name?: string;
}

interface MockPaymentRequest {
  success?: boolean;
}

@Controller('stripe-mock')
export class StripeMockController {
  private readonly logger = new Logger(StripeMockController.name);

  constructor(private readonly stripeMockService: StripeMockService) {}

  @Post('create-checkout-session')
  @UseGuards(JwtAuthGuard)
  async createCheckoutSession(@GetUser() user: UserFromJwt) {
    this.logger.log(
      `[CONTROLLER] Create checkout session for user: ${user.id}`,
    );

    try {
      const session = await this.stripeMockService.createCheckoutSession(
        user.id,
      );

      return {
        statusCode: HttpStatus.OK,
        message: 'Mock checkout session created successfully',
        data: session,
      };
    } catch (error) {
      this.logger.error('[CONTROLLER] Error creating checkout session:', error);
      throw error;
    }
  }

  @Post('process-payment/:sessionId')
  async processMockPayment(
    @Param('sessionId') sessionId: string,
    @Body() body: MockPaymentRequest,
  ) {
    this.logger.log(`[CONTROLLER] Process payment for session: ${sessionId}`);

    try {
      const result = await this.stripeMockService.handleMockPayment(
        sessionId,
        body.success !== false, // default to true
      );

      return {
        statusCode: HttpStatus.OK,
        message: 'Mock payment processed',
        data: result,
      };
    } catch (error) {
      this.logger.error('[CONTROLLER] Error processing mock payment:', error);
      throw error;
    }
  }

  @Get('session-status/:sessionId')
  @UseGuards(JwtAuthGuard)
  async getSessionStatus(@Param('sessionId') sessionId: string) {
    this.logger.log(`[CONTROLLER] Get status for session: ${sessionId}`);

    try {
      const status = await this.stripeMockService.getSessionStatus(sessionId);

      return {
        statusCode: HttpStatus.OK,
        message: 'Mock session status retrieved successfully',
        data: status,
      };
    } catch (error) {
      this.logger.error('[CONTROLLER] Error getting session status:', error);
      throw error;
    }
  }
}
