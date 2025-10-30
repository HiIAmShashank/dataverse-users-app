import { Badge, createTableColumn, TableCellLayout, type TableColumnDefinition } from "@fluentui/react-components";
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

