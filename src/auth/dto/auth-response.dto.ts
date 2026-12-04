import type { UserResponseDto } from '../../users/dto/user-response.dto.js';

export interface AuthResponseDto {
  accessToken: string;
  tokenType: 'Bearer';
  expiresIn: number;
  user: UserResponseDto;
}
