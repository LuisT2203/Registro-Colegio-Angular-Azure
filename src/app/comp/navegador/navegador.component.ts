import { CommonModule } from '@angular/common';
import { Component, HostListener } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../service/auth.service';

@Component({
  selector: 'app-navegador',
  standalone: true,
  imports: [RouterLink,CommonModule],
  templateUrl: './navegador.component.html',
  styleUrl: './navegador.component.css'
})
export class NavegadorComponent {
  constructor(public authService: AuthService) {}

  isSidebarClosed = false;
  isSidebarOpenMobile = false;
  windowWidth = window.innerWidth;

  @HostListener('window:resize', ['$event'])
  onResize(event: any) {
    this.windowWidth = window.innerWidth;
    // Opcional: Cierra el sidebar móvil si se pasa a escritorio
    if (this.windowWidth > 576) {
      this.isSidebarOpenMobile = false;
    }
  }

  toggleSidebar() {
    // Detecta si es móvil
    if (window.innerWidth <= 576) {
      this.isSidebarOpenMobile = !this.isSidebarOpenMobile;
    } else {
      this.isSidebarClosed = !this.isSidebarClosed;
      const contentArea = document.querySelector('.content-area');
      if (contentArea) {
        if (this.isSidebarClosed) {
          contentArea.classList.add('shrinked');
        } else {
          contentArea.classList.remove('shrinked');
        }
      }
    }
  }

  closeSidebarMobile() {
    this.isSidebarOpenMobile = false;
  }

  expandedMenus: Set<string> = new Set();

  toggleSubMenu(event: Event) {
    event.preventDefault();
    const target = event.currentTarget as HTMLElement;
    const parentLi = target.closest('.nav-group') as HTMLElement;
    if (parentLi) {
      const menuId = parentLi.querySelector('.sub-nav')?.id || '';
      if (this.expandedMenus.has(menuId)) {
        this.expandedMenus.delete(menuId);
      } else {
        this.expandedMenus.add(menuId);
      }
    }
  }

  isMenuExpanded(menuId: string): boolean {
    return this.expandedMenus.has(menuId);
  }

  logout() {
    this.authService.logout();
  }
}
