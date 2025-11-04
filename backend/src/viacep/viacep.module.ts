// src/viacep/viacep.module.ts
import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios'; // ← Importe daqui
import { ViaCepService } from './viacep.service';

@Module({
  imports: [
    HttpModule.register({
      timeout: 5000,
      maxRedirects: 5,
    }),
  ],
  providers: [ViaCepService],
  exports: [ViaCepService],
})
export class ViaCepModule {}
