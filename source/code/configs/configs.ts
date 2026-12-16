/**
 * CONFIGS — THE PUBLIC BARREL OF THE CONFIG SUBSYSTEM
 * ---------------------------------------------------
 * Re-exports the leaf EDN loader (`./loader`) and the typed conf aggregator
 * (`./confs`) without introducing a circular dependency between them.
 */
export * from '@/configs/loader';
export * from '@/configs/confs';
export { default } from '@/configs/loader';
