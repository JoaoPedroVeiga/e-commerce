import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ProductsModule } from './products/products.module';
import { CartModule } from './cart/cart.module';
import { AddressModule } from './address/address.module';
import { ViaCepModule } from './viacep/viacep.module';
import { StripeMockModule } from './stripe/stripe-mock.module';
import { FavoritesModule } from './favorites/favorites.module';
import { OrderModule } from './order/order.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    AuthModule,
    UsersModule,
    ProductsModule,
    CartModule,
    AddressModule,
    ViaCepModule,
    StripeMockModule,
    FavoritesModule,
    OrderModule,
  ],
})
export class AppModule {}
