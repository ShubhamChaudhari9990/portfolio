import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { AdminRoutingModule } from './admin-routing.module';
import { AdminLayoutComponent } from './admin-layout/admin-layout.component';
import { ContactsComponent } from './contacts/contacts.component';
import { AdminAuthService } from './admin-auth.service';

@NgModule({
  declarations: [AdminLayoutComponent, ContactsComponent],
  imports: [CommonModule, AdminRoutingModule, FormsModule],
  providers: [AdminAuthService],
})
export class AdminModule {}
