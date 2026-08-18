import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Plus, Users } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { useGroups, useCreateGroup } from '@/hooks/api/useGroups';

const createGroupSchema = z.object({
  name: z.string().min(1, 'Give the group a name').max(100),
  description: z.string().max(500).optional(),
});
type CreateGroupValues = z.infer<typeof createGroupSchema>;

const Groups: React.FC = () => {
  const navigate = useNavigate();
  const { groups, isLoading } = useGroups();
  const createGroup = useCreateGroup();
  const [showCreate, setShowCreate] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateGroupValues>({ resolver: zodResolver(createGroupSchema) as never });

  // react-hook-form's handleSubmit + zodResolver widens `name` back to
  // optional in the inferred callback type even though the schema requires
  // it (zodResolver(createGroupSchema) as never above works around the same
  // friction seen in Login.tsx) - reassert the validated shape here.
  const onSubmit = (values: CreateGroupValues) => {
    createGroup.mutate({ name: values.name!, description: values.description }, {
      onSuccess: (group) => {
        setShowCreate(false);
        reset();
        navigate(`/groups/${group._id}`);
      },
    });
  };

  return (
    <div className="min-h-screen bg-spendwise-offWhite pb-20 lg:pb-8">
      <motion.div
        className="bg-white p-4 shadow-sm flex items-center sticky top-0 z-10"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Link to="/dashboard" className="mr-4 lg:hidden">
          <ArrowLeft className="w-6 h-6 text-spendwise-darkGray" />
        </Link>
        <h1 className="text-xl font-semibold text-spendwise-darkGray">Groups</h1>
      </motion.div>

      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-semibold text-spendwise-darkGray">
            Split expenses with friends
          </h2>
          <button
            onClick={() => setShowCreate(true)}
            className="bg-spendwise-blue text-white p-2 rounded-full"
            aria-label="Create group"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>

        {!isLoading && groups.length === 0 && (
          <motion.div
            className="mt-4 bg-white rounded-xl shadow-sm border border-spendwise-lightGray/50 p-6 text-center"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Users className="w-16 h-16 text-spendwise-blue/50 mx-auto mb-3" />
            <h3 className="text-spendwise-darkGray font-medium mb-1">No Groups Yet</h3>
            <p className="text-sm text-spendwise-gray mb-3">
              Create a group to split trips, rent, or shared bills with friends - and see who
              owes who.
            </p>
            <button
              onClick={() => setShowCreate(true)}
              className="bg-spendwise-blue text-white py-2 px-4 rounded-md text-sm font-medium"
            >
              Create Your First Group
            </button>
          </motion.div>
        )}

        <div className="lg:grid lg:grid-cols-2 lg:gap-4 lg:items-start space-y-3 lg:space-y-0">
          {groups.map((group) => (
            <motion.div
              key={group._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Link
                to={`/groups/${group._id}`}
                className="block bg-white rounded-xl shadow-sm border border-spendwise-lightGray/50 p-4 hover:border-spendwise-blue/50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-medium text-spendwise-darkGray">{group.name}</h3>
                    {group.description && (
                      <p className="text-sm text-spendwise-gray mt-0.5">{group.description}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-1 text-spendwise-gray text-sm shrink-0 ml-3">
                    <Users className="w-4 h-4" />
                    {group.members.length}
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>

      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create a group</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="group-name">Name</Label>
              <Input id="group-name" placeholder="Goa Trip" {...register('name')} />
              {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="group-description">Description (optional)</Label>
              <Textarea
                id="group-description"
                placeholder="Weekend getaway with the gang"
                rows={2}
                {...register('description')}
              />
            </div>
            <DialogFooter>
              <Button type="submit" disabled={isSubmitting} className="w-full">
                Create Group
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Groups;
