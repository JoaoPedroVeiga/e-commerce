export class FavoriteResponseDto {
  id: string;
  productId: string;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
  product?: {
    id: string;
    name: string;
    price: number;
    imageUrl?: string;
  };
}

export class FavoritesListResponseDto {
  statusCode: number;
  message: string;
  favorites: FavoriteResponseDto[];
  total: number;
}
