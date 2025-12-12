export class CreateAssertionDto {
  type: string;       // TITLE_CONTAINS | ELEMENT_EXISTS | TEXT_EQUALS
  selector?: string;  // required when type uses selector
  expected?: string;
}
