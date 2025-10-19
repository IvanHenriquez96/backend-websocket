import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ShopGateway } from './modules/shop/shop.gateway';

@Module({
  imports: [],
  controllers: [AppController],
  providers: [AppService, ShopGateway],
})
export class AppModule {}
