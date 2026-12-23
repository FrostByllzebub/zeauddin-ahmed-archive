import {getRepublications} from './publication-history';

type Edition = {publication:string; publishedAt:string};
export function editions<T extends Edition & {slug:string}>(record:T) {
  return [record,...getRepublications(record.slug)];
}
export function matchesEdition(record:Edition & {slug:string}, publication='',year='') {
  return editions(record).some(e=>(!publication || e.publication===publication)
    && (!year || e.publishedAt.startsWith(year+'-')));
}
export function editionText(slug:string) {
  return getRepublications(slug).map(e=>e.publication+' '+e.title).join(' ');
}
