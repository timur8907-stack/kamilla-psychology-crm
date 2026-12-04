/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AppRouter } from './app/AppRouter';
import { BookingProvider } from '@/src/app/providers/BookingProvider';;
import { FirebaseProvider } from './app/providers/FirebaseProvider';
import { QueryProvider } from './app/providers/QueryProvider';

export default function App() {
  return (
    <FirebaseProvider>
      <QueryProvider>
        <BookingProvider>
          <AppRouter />
        </BookingProvider>
      </QueryProvider>
    </FirebaseProvider>
  );
}
