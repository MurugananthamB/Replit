import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ServiceRequest } from "@shared/schema";
import Sidebar from "@/components/layout/Sidebar";
import MobileNav from "@/components/layout/MobileNav";
import Header from "@/components/layout/Header";
import ServiceStatus from "@/components/service/ServiceStatus";
import { Link } from "wouter";
import { formatDate, formatPrice, getStatusColor, getStatusDisplayText } from "@/lib/utils";
import { Search, Filter, Calendar, FileText, ChevronRight, Download } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Separator } from "@/components/ui/separator";

export default function ServiceHistory() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [dateFilter, setDateFilter] = useState<string | null>(null);

  // Fetch service requests
  const { data: serviceRequests, isLoading } = useQuery({
    queryKey: ["/api/service-requests"],
    queryFn: async () => {
      const res = await fetch("/api/service-requests");
      if (!res.ok) throw new Error("Failed to fetch service requests");
      return res.json() as Promise<ServiceRequest[]>;
    },
  });

  // Filter requests by search, status, and date
  const filteredRequests = serviceRequests ? serviceRequests.filter(request => {
    // Search filter
    if (searchQuery) {
      const searchLower = searchQuery.toLowerCase();
      const matchesSearch = 
        request.serviceType.toLowerCase().includes(searchLower) ||
        request.description.toLowerCase().includes(searchLower) ||
        request.id.toString().includes(searchLower);
      
      if (!matchesSearch) return false;
    }
    
    // Status filter
    if (statusFilter && request.status !== statusFilter) {
      return false;
    }
    
    // Date filter
    if (dateFilter) {
      const requestDate = new Date(request.createdAt).toISOString().split('T')[0];
      const today = new Date().toISOString().split('T')[0];
      const lastWeek = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      const lastMonth = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      
      if (dateFilter === 'today' && requestDate !== today) return false;
      if (dateFilter === 'week' && requestDate < lastWeek) return false;
      if (dateFilter === 'month' && requestDate < lastMonth) return false;
    }
    
    return true;
  }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()) : [];

  return (
    <div className="flex flex-col min-h-screen">
      {/* Mobile Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50 lg:hidden">
        <div className="max-w-7xl mx-auto px-4 py-3 flex justify-between items-center">
          <div className="flex items-center">
            <div className="text-2xl font-bold text-primary">
              <span>Ni</span><span className="text-secondary">Mu</span><span>Lo</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex-grow flex">
        {/* Sidebar for Larger Screens */}
        <Sidebar />

        {/* Main Content */}
        <main className="flex-grow p-4 sm:p-6 lg:px-8 pb-20 lg:pb-6">
          <div className="max-w-7xl mx-auto">
            {/* Page Header */}
            <div className="mb-6">
              <Header title="Service History" />
              <p className="text-neutral-500 mt-1">View and manage your past service requests</p>
            </div>

            {/* Filters */}
            <Card className="mb-6">
              <CardContent className="p-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-400 h-4 w-4" />
                    <Input
                      placeholder="Search by service type or description"
                      className="pl-9"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                  <div className="flex items-center space-x-2">
                    <Filter className="text-neutral-400 h-4 w-4" />
                    <Select
                      value={statusFilter || ""}
                      onValueChange={(value) => setStatusFilter(value === "" ? null : value)}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Filter by status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">All statuses</SelectItem>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="accepted">Accepted</SelectItem>
                        <SelectItem value="in_progress">In Progress</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                        <SelectItem value="cancelled">Cancelled</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Calendar className="text-neutral-400 h-4 w-4" />
                    <Select
                      value={dateFilter || ""}
                      onValueChange={(value) => setDateFilter(value === "" ? null : value)}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Filter by date" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">All time</SelectItem>
                        <SelectItem value="today">Today</SelectItem>
                        <SelectItem value="week">Last 7 days</SelectItem>
                        <SelectItem value="month">Last 30 days</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Service History Table */}
            <Card>
              <CardContent className="p-0">
                {isLoading ? (
                  <div className="p-8">
                    <div className="space-y-4">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <div key={i} className="flex items-center space-x-4">
                          <Skeleton className="h-12 w-12 rounded-full" />
                          <div className="space-y-2">
                            <Skeleton className="h-4 w-[250px]" />
                            <Skeleton className="h-4 w-[200px]" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : filteredRequests.length > 0 ? (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Request ID</TableHead>
                        <TableHead>Service Type</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredRequests.map((request) => {
                        const statusColor = getStatusColor(request.status);
                        return (
                          <TableRow key={request.id}>
                            <TableCell className="font-medium">#{request.id}</TableCell>
                            <TableCell>{request.serviceType}</TableCell>
                            <TableCell>{formatDate(request.createdAt)}</TableCell>
                            <TableCell>
                              {request.totalAmount 
                                ? formatPrice(request.totalAmount) 
                                : <span className="text-neutral-400">-</span>}
                            </TableCell>
                            <TableCell>
                              <Badge className={`${statusColor.bg} ${statusColor.text}`}>
                                {getStatusDisplayText(request.status)}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex justify-end space-x-2">
                                {request.status === 'completed' && (
                                  <Button size="sm" variant="outline">
                                    <Download className="h-4 w-4 mr-1" />
                                    Invoice
                                  </Button>
                                )}
                                <Link href={`/services/${request.id}`}>
                                  <Button size="sm" variant="outline">
                                    Details
                                    <ChevronRight className="h-4 w-4 ml-1" />
                                  </Button>
                                </Link>
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                ) : (
                  <div className="flex flex-col items-center justify-center py-12">
                    <FileText className="h-12 w-12 text-neutral-300 mb-4" />
                    <h3 className="text-lg font-medium text-neutral-900 mb-1">No service history found</h3>
                    <p className="text-neutral-500 mb-6 text-center max-w-md">
                      {searchQuery || statusFilter || dateFilter 
                        ? "No results match your search criteria. Try adjusting your filters."
                        : "You haven't requested any services yet."}
                    </p>
                    {(searchQuery || statusFilter || dateFilter) ? (
                      <Button 
                        variant="outline"
                        onClick={() => {
                          setSearchQuery("");
                          setStatusFilter(null);
                          setDateFilter(null);
                        }}
                      >
                        Clear Filters
                      </Button>
                    ) : (
                      <Link href="/services">
                        <Button>Request a Service</Button>
                      </Link>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Summary Section */}
            {filteredRequests.length > 0 && (
              <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-center">
                      <h3 className="text-lg font-medium mb-2">Total Services</h3>
                      <p className="text-3xl font-bold text-primary">{filteredRequests.length}</p>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-center">
                      <h3 className="text-lg font-medium mb-2">Completed</h3>
                      <p className="text-3xl font-bold text-success">
                        {filteredRequests.filter(r => r.status === 'completed').length}
                      </p>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-center">
                      <h3 className="text-lg font-medium mb-2">Total Spent</h3>
                      <p className="text-3xl font-bold text-secondary">
                        {formatPrice(
                          filteredRequests
                            .filter(r => r.status === 'completed' && r.totalAmount)
                            .reduce((sum, r) => sum + (r.totalAmount || 0), 0)
                        )}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Mobile Navigation */}
      <MobileNav />
    </div>
  );
}
