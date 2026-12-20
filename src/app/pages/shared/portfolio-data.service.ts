import { Injectable } from '@angular/core';
import { AngularFirestore } from '@angular/fire/compat/firestore';
import { Observable, of } from 'rxjs';
import { catchError, map, shareReplay } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class PortfolioDataService {
  readonly developerAbout$: Observable<any>;

  constructor(private afs: AngularFirestore) {
    this.developerAbout$ = this.afs
      .collection('about', (ref) => ref.where('profile', '==', 'developer'))
      .valueChanges()
      .pipe(
        map((data) => (data && data.length > 0 ? data[data.length - 1] : null)),
        catchError(() => of(null)),
        shareReplay({ bufferSize: 1, refCount: true })
      );
  }
}
