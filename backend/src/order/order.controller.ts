// order/order.controller.ts
import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Query,
  UseGuards,
  HttpStatus,
  Request,
  ForbiddenException,
} from '@nestjs/common';
import { OrderService } from './order.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('orders')
@UseGuards(JwtAuthGuard)
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Post()
  async create(@Body() createOrderDto: CreateOrderDto, @Request() req) {
    // Agora passamos o userId como segundo parâmetro
    const order = await this.orderService.create(createOrderDto, req.user.id);

    return {
      statusCode: HttpStatus.CREATED,
      message: 'Order created successfully',
      order,
    };
  }

  @Get()
  async findAll(@Request() req, @Query('status') status?: string) {
    const orders = await this.orderService.findByUser(req.user.id);

    return {
      statusCode: HttpStatus.OK,
      message: 'Orders retrieved successfully',
      orders,
    };
  }

  @Get('my-orders')
  async findMyOrders(@Request() req) {
    const orders = await this.orderService.findByUser(req.user.id);
    return {
      statusCode: HttpStatus.OK,
      message: 'User orders retrieved successfully',
      orders,
    };
  }

  @Get('stats')
  async getStats(@Request() req) {
    const userOrders = await this.orderService.findByUser(req.user.id);

    const stats = {
      totalOrders: userOrders.length,
      totalRevenue: userOrders.reduce((sum, order) => sum + order.total, 0),
      ordersByStatus: userOrders.reduce((acc, order) => {
        acc[order.status] = (acc[order.status] || 0) + 1;
        return acc;
      }, {}),
    };

    return {
      statusCode: HttpStatus.OK,
      message: 'Order stats retrieved successfully',
      stats,
    };
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @Request() req) {
    const order = await this.orderService.findOne(id, req.user.id);
    return {
      statusCode: HttpStatus.OK,
      message: 'Order retrieved successfully',
      order,
    };
  }

  @Patch(':id/status')
  async updateStatus(
    @Param('id') id: string,
    @Body() updateOrderStatusDto: UpdateOrderStatusDto,
    @Request() req,
  ) {
    const order = await this.orderService.findOne(id, req.user.id);

    if (updateOrderStatusDto.status !== 'cancelled') {
      throw new ForbiddenException('You can only cancel your own orders');
    }

    const updatedOrder = await this.orderService.cancelOrder(id, req.user.id);
    return {
      statusCode: HttpStatus.OK,
      message: 'Order status updated successfully',
      order: updatedOrder,
    };
  }

  @Post(':id/cancel')
  async cancelOrder(@Param('id') id: string, @Request() req) {
    const order = await this.orderService.cancelOrder(id, req.user.id);
    return {
      statusCode: HttpStatus.OK,
      message: 'Order cancelled successfully',
      order,
    };
  }
}
