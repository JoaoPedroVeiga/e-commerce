// src/stripe/stripe-mock.module.ts
import { Module } from '@nestjs/common';
import { StripeMockService } from './stripe-mock.service';
import { StripeMockController } from './stripe-mock.controller';
import { CartModule } from '../cart/cart.module';
import { OrderModule } from 'src/order/order.module';

@Module({
  imports: [CartModule, OrderModule],
  controllers: [StripeMockController],
  providers: [StripeMockService],
  exports: [StripeMockService],
})
export class StripeMockModule {}
