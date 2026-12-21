import { Component, OnDestroy, OnInit } from '@angular/core';
import { AngularFirestore } from '@angular/fire/compat/firestore';
import { ToastrService } from 'ngx-toastr';
import { Subscription } from 'rxjs';

export interface ContactRecord {
  name: string;
  email: string;
  message: string;
  createdAt?: string | number | Date | { toMillis?: () => number; seconds?: number };
}

type SortKey = 'name' | 'email' | 'createdAt';

function getTimestampMs(value?: ContactRecord['createdAt']): number | null {
  if (!value) return null;
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value.getTime();
  if (typeof value === 'object') {
    if (typeof value.toMillis === 'function') return value.toMillis();
    if (typeof value.seconds === 'number') return value.seconds * 1000;
    return null;
  }
  const ms = new Date(value).getTime();
  return Number.isNaN(ms) ? null : ms;
}

@Component({
  selector: 'app-contacts',
  templateUrl: './contacts.component.html',
  styleUrls: ['./contacts.component.css'],
})
export class ContactsComponent implements OnInit, OnDestroy {
  allContacts: ContactRecord[] = [];
  searchQuery = '';
  sortKey: SortKey = 'createdAt';
  sortDir: 'asc' | 'desc' = 'desc';
  pageSize = 10;
  pageIndex = 0;
  readonly pageSizeOptions = [5, 10, 25, 50];

  isLoading = true;
  loadError = false;
  copiedEmail: string | null = null;

  private sub?: Subscription;

  constructor(
    public afs: AngularFirestore,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    this.sub = this.afs
      .collection<ContactRecord>('contactSubmissions')
      .valueChanges()
      .subscribe({
        next: (data) => {
          this.allContacts = (data || []).map((item) => ({
            name: String(item?.name || '').trim(),
            email: String(item?.email || '').trim(),
            message: String(item?.message || '').trim(),
            createdAt: item?.createdAt,
          }));
          this.isLoading = false;
          this.loadError = false;
          this.ensureValidPage();
        },
        error: () => {
          this.isLoading = false;
          this.loadError = true;
        },
      });
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }

  get filteredContacts(): ContactRecord[] {
    const query = this.searchQuery.trim().toLowerCase();
    const list = query
      ? this.allContacts.filter(
          (item) =>
            item.name.toLowerCase().includes(query) ||
            item.email.toLowerCase().includes(query) ||
            item.message.toLowerCase().includes(query)
        )
      : [...this.allContacts];

    const factor = this.sortDir === 'asc' ? 1 : -1;
    return list.sort((a, b) => {
      if (this.sortKey === 'createdAt') {
        const timeA = getTimestampMs(a.createdAt);
        const timeB = getTimestampMs(b.createdAt);
        if (timeA === null && timeB === null) return 0;
        if (timeA === null) return 1; // Keep undated legacy records at the bottom.
        if (timeB === null) return -1;
        return (timeA - timeB) * factor;
      }
      const valA = String(a[this.sortKey] || '').toLowerCase();
      const valB = String(b[this.sortKey] || '').toLowerCase();
      return valA.localeCompare(valB) * factor;
    });
  }

  get pagedContacts(): ContactRecord[] {
    const start = this.pageIndex * this.pageSize;
    return this.filteredContacts.slice(start, start + this.pageSize);
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.filteredContacts.length / this.pageSize));
  }

  get rangeStart(): number {
    return this.filteredContacts.length === 0 ? 0 : this.pageIndex * this.pageSize + 1;
  }

  get rangeEnd(): number {
    return Math.min(this.filteredContacts.length, (this.pageIndex + 1) * this.pageSize);
  }

  get latestDateLabel(): string {
    const timestamps = this.allContacts
      .map((c) => getTimestampMs(c.createdAt))
      .filter((ms): ms is number => ms !== null);
    if (timestamps.length === 0) {
      return '—';
    }
    return this.formatDate(Math.max(...timestamps));
  }

  onSearchChange(): void {
    this.pageIndex = 0;
  }

  clearSearch(): void {
    this.searchQuery = '';
    this.pageIndex = 0;
  }

  onPageSizeChange(size: number): void {
    this.pageSize = Number(size) || 10;
    this.pageIndex = 0;
  }

  toggleSort(key: SortKey): void {
    if (this.sortKey === key) {
      this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortKey = key;
      this.sortDir = key === 'createdAt' ? 'desc' : 'asc';
    }
    this.pageIndex = 0;
  }

  prevPage(): void {
    if (this.pageIndex > 0) {
      this.pageIndex--;
    }
  }

  nextPage(): void {
    if (this.pageIndex < this.totalPages - 1) {
      this.pageIndex++;
    }
  }

  private ensureValidPage(): void {
    if (this.pageIndex >= this.totalPages) {
      this.pageIndex = Math.max(0, this.totalPages - 1);
    }
  }

  copyEmail(email: string): void {
    if (!email) return;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(email).then(() => this.markCopied(email));
    } else {
      const temp = document.createElement('textarea');
      temp.value = email;
      document.body.appendChild(temp);
      temp.select();
      document.execCommand('copy');
      document.body.removeChild(temp);
      this.markCopied(email);
    }
  }

  private markCopied(email: string): void {
    this.copiedEmail = email;
    this.toastr.info('Email copied to clipboard');
    setTimeout(() => {
      if (this.copiedEmail === email) {
        this.copiedEmail = null;
      }
    }, 2200);
  }

  formatDate(value?: ContactRecord['createdAt']): string {
    const ms = getTimestampMs(value);
    if (ms === null) return '—';
    return new Date(ms).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  }

  trackByContact(index: number, item: ContactRecord): string {
    return `${item.email}-${getTimestampMs(item.createdAt) ?? index}`;
  }
}
