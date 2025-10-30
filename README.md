# Dataverse Users App

A lightweight Power Apps code app built with React and TypeScript to display system users from Microsoft Dataverse. This app demonstrates how to create a modern web application that integrates with Power Platform using code-first development.

## Table of Contents

- [Overview](#overview)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
- [Project Setup](#project-setup)
- [Configuration](#configuration)
- [Development](#development)
- [Key Concepts](#key-concepts)
- [Building and Deploying](#building-and-deploying)
- [Limitations](#limitations)
- [Resources](#resources)

## Overview

This code app showcases:
- Integration with Microsoft Dataverse to retrieve system users
- Modern React 18.2.0 with TypeScript
- Fluent UI components for a consistent Microsoft experience
- Power Apps SDK for authentication and data access
- Local development with hot reload

## Prerequisites

### Required Developer Tools

1. **[Visual Studio Code](https://code.visualstudio.com/)** - Code editor
2. **[Node.js](https://nodejs.org/)** (LTS version) - JavaScript runtime
3. **[Git](https://git-scm.com/)** - Version control
4. **[Power Platform CLI](https://learn.microsoft.com/en-us/power-platform/developer/cli/introduction)** - Command-line tool for Power Platform

### Installation

Install the Power Platform CLI using one of these methods:

**Option 1: .NET Tool (Recommended)**
```powershell
dotnet tool install --global Microsoft.PowerApps.CLI.Tool
```

**Option 2: MSI Installer**
Download from the [official documentation](https://learn.microsoft.com/en-us/power-platform/developer/howto/install-cli-msi)

After installation, restart your terminal or VS Code.

### Environment Setup

#### Enable Code Apps on Your Power Platform Environment

> **Note:** Code apps are currently in preview and require admin privileges to enable.

1. Go to [Power Platform admin center](https://admin.powerplatform.microsoft.com)
2. Navigate to **Manage** > **Environments** > select your target environment
3. Navigate to **Settings** > Expand **Product** > Select **Features**
4. Find **Power Apps code apps** and toggle **Enable code apps**
5. Click **Save**

#### License Requirements

End-users running code apps need a [Power Apps Premium license](https://www.microsoft.com/power-platform/products/power-apps/pricing).

## Getting Started

### Authenticate with Power Platform

Connect to your Power Platform environment:

```powershell
pac auth create --environment <YOUR_ENVIRONMENT_ID>
```

> **Tip:** You can find your environment ID in the Power Platform admin center or by using `pac env list`

### Create Project Directory

```powershell
cd power-apps-code-apps
npm create vite@latest dataverse-users-app -- --template react-ts
cd dataverse-users-app
```

## Project Setup

### Install Dependencies

```powershell
# Install Power Apps SDK and React (specific version required)
npm install @microsoft/power-apps react@18.2.0 react-dom@18.2.0 --save-exact

# Install Fluent UI components
npm install @fluentui/react-components @fluentui/react-icons
```

> **Important:** Code apps currently require React 18.2.0 specifically. Using other versions may cause compatibility issues.

### Configure Vite

Update `vite.config.ts`:

```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: "./",
  server: {
    host: "::",
    port: 3000,
  },
  plugins: [react()],
})
```

> **Note:** Port 3000 is required by the Power SDK in the default configuration.

### Update Package Scripts

Modify `package.json` scripts section:

```json
{
  "scripts": {
    "dev": "start /B vite && pac code run",
    "dev:vite": "vite",
    "build": "tsc -b && vite build",
    "lint": "eslint .",
    "preview": "vite preview"
  }
}
```

> **macOS Users:** Replace `start /B vite` with just `vite` in the dev script.

## Configuration

### Initialize Code App

```powershell
pac code init --displayName "Dataverse Users App" --description "A lightweight app to display system users from Dataverse"
```

This creates a `power.config.json` file in your project.

**Expected Output:**
```
Connected as <your-email>
Created power.config.json for Dataverse Users App.
```

### Add Dataverse Data Source

```powershell
pac code add-data-source -a dataverse -t systemuser
```

This command:
- Updates `power.config.json` with the systemuser table configuration
- Generates TypeScript models and service methods in the `src/generated` folder
- Creates type-safe interfaces for working with Dataverse data

**Sample `power.config.json` structure:**

```json
{
  "databaseReferences": {
    "default.cds": {
      "state": "Configured",
      "instanceUrl": "https://yourorg.crm.dynamics.com/",
      "webApiVersion": "v9.0",
      "dataSources": {
        "users": {
          "entitySetName": "systemusers",
          "logicalName": "systemuser",
          "isHidden": false
        }
      },
      "version": "v9.0",
      "environmentVariableName": ""
    }
  }
}
```

> **Warning:** Avoid manually editing the JSON to add data sources. Always use `pac code add-data-source` to ensure proper code generation.

## Development

### Create Power Provider Component

Create `src/PowerProvider.tsx`:

```typescript
import type { ReactNode } from 'react';

interface PowerProviderProps {
  children: ReactNode;
}

export default function PowerProvider({ children }: PowerProviderProps) {
  return <>{children}</>;
}
```

### Update Main Entry Point

Update `src/main.tsx`:

```typescript
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { FluentProvider, webLightTheme } from '@fluentui/react-components'
import PowerProvider from './PowerProvider.tsx'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PowerProvider>
      <FluentProvider theme={webLightTheme}>
        <App />
      </FluentProvider>
    </PowerProvider>
  </StrictMode>,
)
```

### Update App Component

Update `src/App.tsx` with initialization and data loading:

```typescript
import { useEffect, useState } from 'react';
import { initialize } from '@microsoft/power-apps';
import { Spinner, Title3 } from '@fluentui/react-components';
import { SystemusersService } from './generated/services/SystemusersService';
import type { Systemusers } from './generated/models/SystemusersModel';
import DataTableUsers from './DataTableUsers';
import styles from './App.module.css';

function App() {
  const [isInitialized, setIsInitialized] = useState(false);
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<Systemusers[]>([]);

  // Initialize Power Apps SDK
  useEffect(() => {
    const init = async () => {
      try {
        await initialize();
        setIsInitialized(true);
      } catch (err) {
        console.error('Failed to initialize Power Apps SDK:', err);
        setLoading(false);
      }
    };
    init();
  }, []);

  // Fetch users after initialization
  useEffect(() => {
    if (!isInitialized) return;

    const loadUsers = async () => {
      try {
        setLoading(true);

        const result = await SystemusersService.getAll({
          select: [
            'systemuserid',
            'fullname',
            'internalemailaddress',
            'isdisabled',
            'domainname',
            'title',
          ],
          orderBy: ['fullname asc'],
          top: 100,
        });

        if (result.success && result.data) {
          // Convert object with numeric keys to array
          const usersArray = Object.values(result.data) as Systemusers[];
          setUsers(usersArray);
        }
      } catch (err) {
        console.error('Failed to load users:', err);
      } finally {
        setLoading(false);
      }
    };

    loadUsers();
  }, [isInitialized]);

  // Show loading state
  if (!isInitialized || loading) {
    return (
      <div className={styles.loadingContainer}>
        <Spinner 
          size="extra-large" 
          label={!isInitialized ? "Initializing Power Apps SDK..." : "Loading users..."} 
        />
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <Title3>Dataverse Users</Title3>
      </div>
      <DataTableUsers items={users} />
    </div>
  );
}

export default App;
```

### Create Data Table Component

Create `src/DataTableUsers.tsx`:

```typescript
import {
  DataGrid,
  DataGridBody,
  DataGridRow,
  DataGridHeader,
  DataGridHeaderCell,
  DataGridCell,
} from "@fluentui/react-components";
import { columns } from "./DataTableUsersColumns";
import type { Systemusers } from "./generated/models/SystemusersModel";

interface DataTableUsersProps {
  items: Systemusers[];
}

const DataTableUsers = ({ items }: DataTableUsersProps) => {
  return (
    <DataGrid
      items={items}
      columns={columns}
      sortable
      resizableColumns
      columnSizingOptions={{
        fullname: {
          minWidth: 200,
          defaultWidth: 250,
        },
        email: {
          minWidth: 200,
          defaultWidth: 300,
        },
        title: {
          minWidth: 150,
          defaultWidth: 200,
        },
        status: {
          minWidth: 120,
          defaultWidth: 150,
        },
      }}
    >
      <DataGridHeader>
        <DataGridRow>
          {({ renderHeaderCell }) => (
            <DataGridHeaderCell>{renderHeaderCell()}</DataGridHeaderCell>
          )}
        </DataGridRow>
      </DataGridHeader>
      <DataGridBody<Systemusers>>
        {({ item, rowId }) => (
          <DataGridRow<Systemusers> key={rowId}>
            {({ renderCell }) => (
              <DataGridCell>{renderCell(item)}</DataGridCell>
            )}
          </DataGridRow>
        )}
      </DataGridBody>
    </DataGrid>
  );
};

export default DataTableUsers;
```

### Define Table Columns

Create `src/DataTableUsersColumns.tsx`:

```typescript
import { 
  Badge, 
  createTableColumn, 
  TableCellLayout, 
  type TableColumnDefinition 
} from "@fluentui/react-components";
import type { Systemusers } from "./generated/models/SystemusersModel";
import { CheckmarkCircleRegular, DismissCircleRegular } from "@fluentui/react-icons";

export const columns: TableColumnDefinition<Systemusers>[] = [
  createTableColumn<Systemusers>({
    columnId: 'fullname',
    renderHeaderCell: () => 'Full Name',
    renderCell: (item) => (
      <TableCellLayout>
        <div>{item.fullname || 'N/A'}</div>
      </TableCellLayout>
    ),
  }),
  createTableColumn<Systemusers>({
    columnId: 'email',
    renderHeaderCell: () => 'Email',
    renderCell: (item) => (
      <TableCellLayout>
        {item.internalemailaddress || 'N/A'}
      </TableCellLayout>
    ),
  }),
  createTableColumn<Systemusers>({
    columnId: 'title',
    renderHeaderCell: () => 'Title',
    renderCell: (item) => (
      <TableCellLayout>
        {item.title || 'N/A'}
      </TableCellLayout>
    ),
  }),
  createTableColumn<Systemusers>({
    columnId: 'status',
    renderHeaderCell: () => 'Status',
    renderCell: (item) => (
      <TableCellLayout>
        {item.isdisabled ? (
          <Badge color="danger" appearance="filled" icon={<DismissCircleRegular />}>
            Disabled
          </Badge>
        ) : (
          <Badge color="success" appearance="filled" icon={<CheckmarkCircleRegular />}>
            Enabled
          </Badge>
        )}
      </TableCellLayout>
    ),
  }),
];
```

### Run the Application Locally

```powershell
npm run dev
```

This command:
1. Starts the Vite development server
2. Launches the Power SDK server for connection handling
3. Opens the app in a test environment

> **Important:** Open the provided URL in the same browser profile as your Power Platform tenant.

## Key Concepts

### SDK Initialization Pattern

**Critical:** Never attempt Dataverse operations before the SDK initializes.

```typescript
// ❌ Wrong - calling Dataverse before initialization
useEffect(() => {
  loadUsers(); // Will fail!
}, []);

// ✅ Correct - wait for initialization
useEffect(() => {
  if (!isInitialized) return;
  loadUsers(); // Safe to call
}, [isInitialized]);
```

### Generated Files

The `pac code add-data-source` command generates:
- **Type-safe interfaces** in `src/generated/models/`
- **Service methods** in `src/generated/services/`

**Benefits:**
- IntelliSense support in your IDE
- Compile-time type checking
- Auto-generated CRUD operations

> **Warning:** Don't modify generated files directly - they're regenerated when you update data sources.

### Supported Dataverse Operations

- **Create** - Add new records
- **Retrieve** - Get single records
- **RetrieveMultiple** - Query multiple records with filtering, sorting, and paging
- **Update** - Modify existing records
- **Delete** - Remove records

### Query Capabilities

- `select` - Choose specific fields
- `filter` - Filter results (delegated to server)
- `orderBy` - Sort results
- `top` - Limit number of results
- Paging support for large datasets

## Building and Deploying

### Build for Production

```powershell
npm run build
```

This runs:
1. TypeScript compilation (`tsc -b`)
2. Vite production build

### Deploy to Power Apps

```powershell
npm run build | pac code push
```

**Expected Output:**
```
Successfully published Code app
App URL: https://apps.powerapps.com/play/...
```

### Access Your App

After deployment:
1. Open the provided URL
2. Or visit [Power Apps](https://make.powerapps.com)
3. Find your app in the apps list
4. Share with users or configure settings

## Limitations

### Current Limitations

- **APIs:** Code apps can invoke external APIs but don't yet support Content Security Policy (CSP)
- **Storage:** No support for Storage Shared Access Signature (SAS) IP restrictions
- **Git Integration:** Power Platform Git integration not yet supported
- **Monitoring:** No native Azure Application Insights integration (can be added manually)
- **Mobile:** Not supported in Power Apps mobile app or Power Apps for Windows
- **PowerBI:** PowerBI integration not yet available

### Dataverse Limitations

- Retrieving formatted values/display names for option sets
- Lookup fields (including polymorphic lookups)
- Dataverse actions and functions
- Deleting Dataverse datasources via PAC CLI
- Schema definition (entity metadata) CRUD
- FetchXML support
- Alternate key support

## Troubleshooting

### App Stuck on "Fetching your app" Screen

1. Verify you ran `npm run build` before `pac code push`
2. Check for errors in `PowerProvider.tsx`
3. Ensure you're using React 18.2.0 exactly

### Authentication Issues

1. Run `pac auth create` to re-authenticate
2. Ensure you're using the same browser profile as your Power Platform tenant
3. Check that your user has access to the environment

### Data Source Errors

1. Verify environment is configured for code apps
2. Ensure you have permissions to the Dataverse table
3. Try removing and re-adding the data source

## Resources

### Official Documentation

- [Power Apps Code Apps Overview](https://learn.microsoft.com/en-us/power-apps/developer/code-apps/overview)
- [Create Your First Code App](https://learn.microsoft.com/en-us/power-apps/developer/code-apps/quickstart)
- [Connect to Dataverse](https://learn.microsoft.com/en-us/power-apps/developer/code-apps/how-to/connect-to-dataverse)
- [Power Platform CLI Reference](https://learn.microsoft.com/en-us/power-platform/developer/cli/introduction)

### Community Resources

- [Power Apps Code Apps GitHub](https://github.com/microsoft/PowerAppsCodeApps)
- [Power Apps Community](https://powerusers.microsoft.com/t5/Power-Apps-Community/ct-p/PowerApps1)
- [Fluent UI Documentation](https://react.fluentui.dev/)

### Tools

- [Visual Studio Code](https://code.visualstudio.com/)
- [Power Platform Tools Extension](https://marketplace.visualstudio.com/items?itemName=microsoft-IsvExpTools.powerplatform-vscode)
- [Vite Documentation](https://vite.dev/)

---

## License

This project is provided as-is for educational and demonstration purposes.

## Contributing

Feel free to submit issues or pull requests to improve this example app.

---

**Note:** Power Apps code apps are currently in preview. Features and capabilities may change before general availability.