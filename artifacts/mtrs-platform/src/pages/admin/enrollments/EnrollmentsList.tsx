import React from "react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { useListEnrollments } from "@workspace/api-client-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";

export function AdminEnrollmentsList() {
  const { data: enrollments = [], isLoading } = useListEnrollments();

  return (
    <AdminLayout>
      <div className="mb-8">
        <h1 className="text-4xl font-black uppercase tracking-tight mb-2">Enrollments</h1>
        <p className="text-muted-foreground">View student enrollments across all courses.</p>
      </div>

      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="border-border hover:bg-transparent">
              <TableHead className="font-bold uppercase tracking-wider">Student</TableHead>
              <TableHead className="font-bold uppercase tracking-wider">Course ID</TableHead>
              <TableHead className="font-bold uppercase tracking-wider">Status</TableHead>
              <TableHead className="font-bold uppercase tracking-wider">Amount Paid</TableHead>
              <TableHead className="font-bold uppercase tracking-wider text-right">Enrolled At</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center">
                  <Skeleton className="h-8 w-full" />
                </TableCell>
              </TableRow>
            ) : enrollments.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-32 text-center text-muted-foreground">
                  No enrollments found.
                </TableCell>
              </TableRow>
            ) : (
              enrollments.map((enrollment) => (
                <TableRow key={enrollment.id} className="border-border border-b last:border-0 hover:bg-muted/50">
                  <TableCell>
                    <div className="font-bold text-foreground">{enrollment.studentName}</div>
                    <div className="text-sm text-muted-foreground">{enrollment.studentEmail}</div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">#{enrollment.courseId}</TableCell>
                  <TableCell>
                    <Badge variant={enrollment.status === 'active' ? 'default' : 'secondary'} className="uppercase">
                      {enrollment.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-bold">
                    ${enrollment.amountPaid.toFixed(2)}
                  </TableCell>
                  <TableCell className="text-right text-muted-foreground">
                    {format(new Date(enrollment.enrolledAt), 'MMM d, yyyy')}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </AdminLayout>
  );
}
