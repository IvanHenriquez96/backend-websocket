import {
  ConnectedSocket,
  MessageBody,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { OpenShop } from './interfaces/openShops.interface';

@WebSocketGateway()
export class ShopGateway {
  @WebSocketServer() server: Server;

  // saving open shops in memory (temporary)
  private openShops = new Map<string, string>();

  afterInit() {
    console.log('WebSocket Shop Initialized!');
  }

  @SubscribeMessage('openShop')
  handleOpenShop(
    @MessageBody()
    { shopId, sellerName }: OpenShop,
    @ConnectedSocket() client: Socket,
  ) {
    client.join(shopId);
    this.openShops.set(shopId, sellerName);
    this.server.emit('shopOpened', { shopId, sellerName });
    console.log(`${sellerName} abrió la tienda ${shopId}`);
  }

  @SubscribeMessage('joinShop')
  handleJoinShop(
    @MessageBody() { shopId, username }: { shopId: string; username: string },
    @ConnectedSocket() client: Socket,
  ) {
    client.join(shopId);
    this.server.to(shopId).emit('userJoined', { username });
    console.log(`${username} se unió a ${shopId}`);
  }

  @SubscribeMessage('message')
  handleMessage(
    @MessageBody()
    { shopId, from, text }: { shopId: string; from: string; text: string },
  ) {
    console.log(`Message: ${text} from ${from} in shop ${shopId}`);
    this.server.to(shopId).emit('message', { from, text });
  }

  @SubscribeMessage('closeShop')
  handleCloseShop(@MessageBody() shopId: string) {
    this.openShops.delete(shopId);
    this.server.emit('shopClosed', shopId);
  }

  @SubscribeMessage('getShops')
  handleGetShops(@ConnectedSocket() client: Socket) {
    const shops = Array.from(this.openShops.entries()).map(
      ([shopId, sellerName]) => ({
        shopId,
        sellerName,
      }),
    );
    console.log('shopList', shops);
    client.emit('shopList', shops);
  }
}
