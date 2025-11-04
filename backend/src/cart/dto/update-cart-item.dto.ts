import { IsNumber, IsPositive, Min } from 'class-validator';

// src/cart/dto/update-cart-item.dto.ts
export class UpdateCartItemDto {
  @IsNumber()
  @IsPositive()
  @Min(1)
  quantity: number;
}
