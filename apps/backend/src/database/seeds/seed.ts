import { NestFactory } from '@nestjs/core';
import { AppModule } from '../../app.module';
import * as bcrypt from 'bcryptjs';
import { UserEntity } from '../../common/entities/user.entity';
import { ProjectEntity } from '../../projects/entities/project.entity';
import { ExpenseEntity } from '../../expenses/entities/expense.entity';
import { CategoryEntity } from '../../categories/entities/category.entity';
import { DataSource } from 'typeorm';

async function seed() {
  const app = await NestFactory.create(AppModule);
  const dataSource = app.get(DataSource);

  try {
    console.log('🌱 Starting seed...');

    // Create demo user
    const userRepository = dataSource.getRepository(UserEntity);
    let demoUser = await userRepository.findOne({
      where: { email: 'demo@example.com' },
    });

    if (!demoUser) {
      const hashedPassword = await bcrypt.hash('Demo@123456', 10);
      demoUser = userRepository.create({
        email: 'demo@example.com',
        username: 'demo',
        passwordHash: hashedPassword,
        fullName: 'Demo User',
        role: 'user',
        isActive: true,
      });
      demoUser = await userRepository.save(demoUser);
      console.log('✅ Demo user created');
    } else {
      console.log('✅ Demo user already exists');
    }

    // Create demo project
    const projectRepository = dataSource.getRepository(ProjectEntity);
    let project = await projectRepository.findOne({
      where: { name: 'Modern House Renovation' },
    });

    if (!project) {
      project = projectRepository.create({
        userId: demoUser.id,
        name: 'Modern House Renovation',
        description: 'Complete renovation of main house with modern updates',
        location: 'Downtown Area',
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-12-31'),
        status: 'in_progress',
      });
      project = await projectRepository.save(project);
      console.log('✅ Demo project created');
    } else {
      console.log('✅ Demo project already exists');
    }

    // Create categories for the project
    const categoryRepository = dataSource.getRepository(CategoryEntity);
    const categoryData = [
      { name: 'Foundation & Structure', color: '#4A90D9' },
      { name: 'Electrical & Plumbing', color: '#E67E22' },
      { name: 'Interior Finishing', color: '#2ECC71' },
      { name: 'Landscaping', color: '#9B59B6' },
    ];

    const categoryMap: Record<string, string> = {};
    for (const cat of categoryData) {
      let category = await categoryRepository.findOne({
        where: { projectId: project.id, name: cat.name },
      });
      if (!category) {
        category = categoryRepository.create({
          projectId: project.id,
          name: cat.name,
          color: cat.color,
        });
        category = await categoryRepository.save(category);
        console.log(`✅ Category "${cat.name}" created`);
      } else {
        console.log(`✅ Category "${cat.name}" already exists`);
      }
      categoryMap[cat.name] = category.id;
    }

    // Create sample expenses
    const expenseRepository = dataSource.getRepository(ExpenseEntity);
    const expenseCount = await expenseRepository.count({
      where: { projectId: project.id },
    });

    if (expenseCount === 0) {
      const expenses = [
        {
          amount: 15000,
          description: 'Foundation excavation work',
          date: new Date('2024-01-15'),
          vendor: 'ABC Construction',
          categoryName: 'Foundation & Structure',
        },
        {
          amount: 12000,
          description: 'Concrete pour',
          date: new Date('2024-02-01'),
          vendor: 'XYZ Concrete',
          categoryName: 'Foundation & Structure',
        },
        {
          amount: 8000,
          description: 'Electrical wiring and installation',
          date: new Date('2024-02-20'),
          vendor: 'ElectroWorks Ltd',
          categoryName: 'Electrical & Plumbing',
        },
        {
          amount: 6000,
          description: 'Plumbing pipes and fixtures',
          date: new Date('2024-03-10'),
          vendor: 'PlumTech Services',
          categoryName: 'Electrical & Plumbing',
        },
        {
          amount: 9000,
          description: 'Interior wall finishing',
          date: new Date('2024-03-25'),
          vendor: 'Interior Designs Co',
          categoryName: 'Interior Finishing',
        },
        {
          amount: 7000,
          description: 'Paint and flooring',
          date: new Date('2024-04-05'),
          vendor: 'Paint Masters',
          categoryName: 'Interior Finishing',
        },
        {
          amount: 5000,
          description: 'Landscaping and garden setup',
          date: new Date('2024-05-01'),
          vendor: 'Green Spaces LLC',
          categoryName: 'Landscaping',
        },
      ];

      for (const exp of expenses) {
        const expense = expenseRepository.create({
          projectId: project.id,
          amount: exp.amount,
          description: exp.description,
          date: exp.date,
          vendor: exp.vendor,
          categoryId: categoryMap[exp.categoryName],
          status: 'recorded',
        });
        await expenseRepository.save(expense);
      }
      console.log('✅ Demo expenses created');
    } else {
      console.log('✅ Demo expenses already exist');
    }

    console.log('🎉 Seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
}

seed();
