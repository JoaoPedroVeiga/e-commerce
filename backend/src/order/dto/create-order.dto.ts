// order/dto/create-order.dto.ts
import { IsString, IsNotEmpty } from 'class-validator';

export class CreateOrderDto {
  @IsString()
  @IsNotEmpty()
  paymentSessionId: string;

  // userId foi removido - será pego do token JWT
}
