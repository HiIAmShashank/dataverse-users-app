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
