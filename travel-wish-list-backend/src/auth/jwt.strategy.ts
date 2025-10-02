import { Controller, Get, Post, Delete, Param, Body, UseGuards, Req } from '@nestjs/common';
import { WishlistService } from '../wishlist/wishlist.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('wishes')
export class WishlistController {
  constructor(private wishesService: WishlistService) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  getWishes(@Req() req) {
    return this.wishesService.getUserWishes(req.user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  addWish(@Req() req, @Body() body: any) {
    return this.wishesService.addWish(req.user.id, body);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  deleteWish(@Req() req, @Param('id') id: string) {
    return this.wishesService.deleteWish(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post('complete/:id')
  completeWish(@Req() req, @Param('id') id: string) {
    return this.wishesService.completeWish(id);
  }

  @UseGuards(JwtAuthGuard)
  @Get('completed')
  getCompleted(@Req() req) {
    return this.wishesService.getCompleted(req.user.id);
  }
}
