
export interface Supplier {
  id: number;
  name: string;
  contactPerson: string | null;
  email: string;
  phone: string;
  address: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface CreateSupplierRequest {
  name: string;
  contactPerson: string | null;
  email: string;
  phone: string;
  address: string | null;
}

export interface UpdateSupplierRequest extends CreateSupplierRequest {
  isActive: boolean;
}

# .NET build files
**/bin/
**/obj/
.vs/
*.user
*.suo

# Node and Angular
**/node_modules/
**/dist/
**/.angular/
npm-debug.log*

# Environment and secrets
.env
.env.*
!.env.example
**/appsettings.Development.json
**/secrets.json

# IDE
.vscode/
.idea/

# Operating system
.DS_Store
Thumbs.db
