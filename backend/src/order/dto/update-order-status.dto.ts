// order/dto/update-order-status.dto.ts
import { IsString, IsNotEmpty, IsIn } from 'class-validator';

const validStatuses = [
  'pending',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
];

export class UpdateOrderStatusDto {
  @IsString()
  @IsNotEmpty()
  @IsIn(validStatuses)
  status: string;
}
