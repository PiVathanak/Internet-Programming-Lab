import { Inject, Injectable, Logger } from '@nestjs/common';
import { JobsStore } from './jobs.store.js';
import { Printer } from './printer.js';
import { PRINT_OPTIONS, type PrintOptions } from './print-options.js';
import type { PrintJob } from './print-job.js';

// The background worker. The request only adds a job to the queue and answers
// at once (202 Accepted); the worker prints the jobs later, one at a time.
@Injectable()
export class PrintWorker {
  private readonly logger = new Logger(PrintWorker.name);
  private busy = false;

  constructor(
    private readonly store: JobsStore,
    private readonly printer: Printer,
    @Inject(PRINT_OPTIONS) private readonly options: PrintOptions,
  ) {}

  // Called after a job is added. It does not wait for the printing:
  // the controller answers the request while the worker keeps going.
  wake(): void {
    void this.drain();
  }

  // Prints every queued job, oldest first, until the queue is empty.
  // Only one drain runs at a time: there is one printer.
  async drain(): Promise<void> {
    if (this.busy) return;
    this.busy = true;
    try {
      let job: PrintJob | undefined;
      while ((job = this.store.nextQueued())) {
        await this.print(job);
      }
    } finally {
      this.busy = false;
    }
  }

  // One job, page by page.
  // async print(job: PrintJob): Promise<void> {
  //   this.store.update(job.id, { status: 'printing', attempts: 1 });
  //   for (let page = job.printed + 1; page <= job.pages; page++) {
  //     await this.printer.printPage(job, page);
  //     this.store.update(job.id, { printed: page });
  //   }
  //   this.store.update(job.id, {
  //     status: 'done',
  //     error: null,
  //     finishedAt: new Date(),
  //   });

    // TODO B (when A works): printPage sometimes throws a PaperJamError.
    //  - put the code above in a loop: attempt = 1 .. this.options.maxAttempts
    //    (and write attempts: attempt instead of attempts: 1)
    //  - catch the error. Its message is e.g. "Paper jam on page 3".
    //    Last attempt: status 'failed', error, finishedAt: new Date(), and this.logger.warn(...).
    //    Otherwise: status 'retrying' with the error, then
    //      await this.options.sleep(this.options.retryMs * 2 ** (attempt - 1))
    //    and go round the loop again.
    //  - the next attempt goes on from the page that jammed: job.printed says where
    //    (the store changes the job object itself, so job.printed is up to date)
  // }
  async print(job: PrintJob): Promise<void> {
  for (let attempt = 1; attempt <= this.options.maxAttempts; attempt++) {
    this.store.update(job.id, { status: 'printing', attempts: attempt });

    try {
      for (let page = job.printed + 1; page <= job.pages; page++) {
        await this.printer.printPage(job, page);
        this.store.update(job.id, { printed: page });
      }

      this.store.update(job.id, {
        status: 'done',
        error: null,
        finishedAt: new Date(),
      });
      return;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);

      if (attempt === this.options.maxAttempts) {
        this.store.update(job.id, {
          status: 'failed',
          error: message,
          finishedAt: new Date(),
        });
        this.logger.warn(`Job ${job.id} failed after ${attempt} attempts: ${message}`);
        return;
      }

      this.store.update(job.id, { status: 'retrying', error: message });
      await this.options.sleep(this.options.retryMs * 2 ** (attempt - 1));
    }
  }
}
}
