import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ArtistasDbService, Artista } from '../../services/artistas-db.service';
import { AgregarArtistaNuevoComponent } from '../../components/agregar-artista-nuevo/agregar-artista-nuevo.component';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-artistas',
  standalone: true,
  imports: [CommonModule, FormsModule, AgregarArtistaNuevoComponent],
  templateUrl: './artistas.component.html',
  styleUrls: ['./artistas.component.css']
})
export class ArtistasComponent implements OnInit, OnDestroy {
  artistasLocales: Artista[] = [];
  artistasNuevos: Artista[] = [];

  currentAudio: HTMLAudioElement | null = null;
  currentArtista: Artista | null = null;

  artistaEditandoId: number | null = null;

  constructor(private artistasDB: ArtistasDbService) { }

  async ngOnInit() {
    const artistasGuardados = await this.artistasDB.obtenerTodos();

    if (artistasGuardados.length === 0) {
      const artistasIniciales: Artista[] = [
        {
          nombre: 'ACDC',
          album: 'Back in Black',
          portada: 'assets/img/ACDC.jpeg',
          audio: 'assets/audio/Ejemplo.mp3'
        },
        {
          nombre: 'Eminem',
          album: 'Encore',
          portada: 'assets/img/Eminem.jpeg',
          audio: 'assets/audio/Ejemplo.mp3'
        },
        {
          nombre: 'Bob Marley',
          album: "Exsodus",
          portada: 'assets/img/Bob Marley.jpeg',
          audio: 'assets/audio/Ejemplo.mp3'
        },
        {
          nombre: 'The Weeknd',
          album: 'Starboy',
          portada: 'assets/img/The Weeknd.jpeg',
          audio: 'assets/audio/Ejemplo.mp3'
        },
        {
          nombre: 'guns n roses',
          album: 'The Spaghetti Incident',
          portada: 'assets/img/guns n roses.jpeg',
          audio: 'assets/audio/Ejemplo.mp3'
        },
        {
          nombre: 'michael jackson',
          album: 'thriller',
          portada: 'assets/img/michael jackson.jpeg',
          audio: 'assets/audio/Ejemplo.mp3'
        }
      ].map(a => ({
        ...a,
        isPlaying: false,
        progreso: 0,
        tiempoActual: '00:00'
      }));

      for (const artista of artistasIniciales) {
        await this.artistasDB.agregar(artista);
      }
    }

    await this.actualizarListas();
  }

  async actualizarListas() {
    const todos = await this.artistasDB.obtenerTodos();
    this.artistasLocales = todos.filter(a => a.audio.startsWith('assets/'));
    this.artistasNuevos = todos.filter(a => a.audio.startsWith('data:audio'));
  }

  // 🔄 Se llama desde el componente hijo al agregar un artista
  async cargarArtistasNuevos() {
    await this.actualizarListas();
  }

  async borrarTodos() {
    await this.artistasDB.borrarTodos();
    this.artistasNuevos = [];
    if (this.currentAudio) this.currentAudio.pause();
  }

  async eliminarArtista(id?: number) {
    if (id === undefined) return;
    await this.artistasDB.borrarPorId(id);
    await this.actualizarListas();
  }

  empezarEdicion(artista: Artista) {
    this.artistaEditandoId = artista.id ?? null;
  }

  cancelarEdicion() {
    this.artistaEditandoId = null;
  }

  async guardarEdicion(artista: Artista) {
    await this.artistasDB.editar(artista);
    this.artistaEditandoId = null;
    await this.actualizarListas();
  }

  toggleAudio(artista: Artista, audioPlayer: HTMLAudioElement) {
    if (this.currentAudio && this.currentAudio !== audioPlayer) {
      this.currentAudio.pause();
      if (this.currentArtista) {
        this.currentArtista.isPlaying = false;
      }
    }

    if (artista.isPlaying) {
      audioPlayer.pause();
      artista.isPlaying = false;
    } else {
      audioPlayer.play();
      artista.isPlaying = true;
      this.currentAudio = audioPlayer;
      this.currentArtista = artista;
    }
  }

  actualizarProgreso(event: any, artista: Artista) {
    const audio = event.target as HTMLAudioElement;
    const porcentaje = (audio.currentTime / audio.duration) * 100;
    artista.progreso = porcentaje;

    const minutos = Math.floor(audio.currentTime / 60);
    const segundos = Math.floor(audio.currentTime % 60);
    artista.tiempoActual = `${minutos.toString().padStart(2, '0')}:${segundos
      .toString()
      .padStart(2, '0')}`;
  }

  finalizarAudio(artista: Artista) {
    artista.isPlaying = false;
    artista.progreso = 0;
    artista.tiempoActual = '00:00';
    this.currentAudio = null;
    this.currentArtista = null;
  }

  ngOnDestroy() {
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio = null;
    }
    if (this.currentArtista) {
      this.currentArtista.isPlaying = false;
    }
  }
}