import { Component } from '@angular/core';
import {FormControl} from '@angular/forms';

interface AddressForm {
  countryCode: FormControl<string | null>;
  country: FormControl<string | null>;
  regionCode: FormControl<number | null>;
  region: FormControl<string | null>;
  departmentCode: FormControl<number | null>;
  department: FormControl<string | null>;
  cityCode: FormControl<number | null>;
  city: FormControl<string | null>;
  streetDistrict: FormControl<string | null>;
}
@Component({
  selector: 'app-address',
  imports: [],
  templateUrl: './address.component.html',
  standalone: true,
  styleUrl: './address.component.scss'
})
export class AddressComponent {

}
