
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';

export interface VendorRequest {
  vendor_Name: string;
  contact_Person?: string | null;
  mobile: string;
  email?: string | null;
  gsT_Number?: string | null;
  address?: string | null;
  remarks?: string | null;
}

export interface Vendor {
  vendor_Code: string;
  vendor_Name: string;
  contact_Person: string | null;
  mobile: string;
  email: string | null;
  gsT_Number: string | null;
  address: string | null;
  remarks: string | null;
  created_On: string | null;
}

export interface VendorApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

@Injectable({
  providedIn: 'root'
})
export class VendorService {

  private apiUrl = `${environment.apiUrl}/Vendor`;

  constructor(private http: HttpClient) {}

  // GET ALL VENDORS
  getAllVendors(): Observable<VendorApiResponse<Vendor[]>> {
    return this.http.get<VendorApiResponse<Vendor[]>>(
      `${this.apiUrl}/GetAllVendors`
    );
  }

  // GET VENDOR BY CODE
  getVendorByCode(
    vendorCode: string
  ): Observable<VendorApiResponse<Vendor>> {
    return this.http.get<VendorApiResponse<Vendor>>(
      `${this.apiUrl}/GetVendorByCode/${encodeURIComponent(vendorCode)}`
    );
  }

  // SAVE VENDOR
  saveVendor(
    data: VendorRequest
  ): Observable<VendorApiResponse<{ vendor_Code: string }>> {
    return this.http.post<VendorApiResponse<{ vendor_Code: string }>>(
      `${this.apiUrl}/SaveVendor`,
      data
    );
  }

  // UPDATE VENDOR
  updateVendor(
    vendorCode: string,
    data: VendorRequest
  ): Observable<VendorApiResponse<{ vendor_Code: string }>> {
    return this.http.post<VendorApiResponse<{ vendor_Code: string }>>(
      `${this.apiUrl}/UpdateVendor/${encodeURIComponent(vendorCode)}`,
      data
    );
  }

 // DELETE VENDOR - HTTP GET
deleteVendor(
  vendorCode: string
): Observable<VendorApiResponse<{ vendor_Code: string }>> {
  return this.http.get<VendorApiResponse<{ vendor_Code: string }>>(
    `${this.apiUrl}/DeleteVendor/${encodeURIComponent(vendorCode)}`
  );
}
}
